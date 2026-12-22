// SPDX-License-Identifier: BSD-3-Clause-Clear
pragma solidity ^0.8.27;

import {FHE, ebool, euint64, externalEuint64} from "@fhevm/solidity/lib/FHE.sol";
import {ZamaMultiChainConfig} from "@fhevm/solidity/config/ZamaConfig.sol";

interface IPrizeToken {
    function balanceOf(address account) external view returns (uint256);
    function approve(address spender, uint256 amount) external returns (bool);
}

/// @dev The subset of Zama's ERC-7984 wrapper this contract uses.
interface IConfidentialWrapper {
    function underlying() external view returns (address);
    function rate() external view returns (uint256);
    function wrap(address to, uint256 amount) external returns (euint64);
    function confidentialTransfer(address to, euint64 amount) external returns (euint64);
}

/**
 * One team, one table. The contract address is the team's payout wallet.
 * There is no owner and no withdraw function: money only leaves through `settle`,
 * split by the rule every member agreed to.
 */
contract SplitTeam is ZamaMultiChainConfig {
    uint64 public constant POINTS = 60;
    uint256 private constant MAX_UNITS = 1e16; // keeps the split inside 64 bits

    IConfidentialWrapper public immutable token;
    IPrizeToken public immutable prizeToken;
    uint8 public immutable equalPercent;
    uint64 public immutable votingDeadline;
    string public name;

    address[] private _members;
    mapping(address => uint256) private _seat; // index + 1
    mapping(address => bool) public agreed;
    mapping(address => bool) public voted;
    uint256 public agreedCount;
    uint256 public votedCount;
    bool public votingClosed;
    uint256 public totalPaid;

    euint64[] private _received; // points received, never readable by anyone
    mapping(address => euint64) private _paid; // readable by that member only

    event Agreed(address indexed member);
    event Voted(address indexed member);
    event VotingClosed();
    event Settled(uint256 amount);

    error NotAMember();
    error NotReady();
    error AlreadyDone();
    error BadInput();

    modifier onlyMember() {
        if (_seat[msg.sender] == 0) revert NotAMember();
        _;
    }

    constructor(
        string memory teamName,
        address[] memory teamMembers,
        uint8 equalShare,
        uint64 deadline,
        address wrapper
    ) {
        uint256 n = teamMembers.length;
        if (n < 2 || n > 6 || deadline <= block.timestamp) revert BadInput();
        if (equalShare != 30 && equalShare != 50 && equalShare != 70) revert BadInput();
        for (uint256 i; i < n; ++i) {
            address m = teamMembers[i];
            if (m == address(0) || _seat[m] != 0) revert BadInput();
            _seat[m] = i + 1;
            _members.push(m);
        }
        name = teamName;
        equalPercent = equalShare;
        votingDeadline = deadline;
        token = IConfidentialWrapper(wrapper);
        prizeToken = IPrizeToken(IConfidentialWrapper(wrapper).underlying());
        _received = new euint64[](n);
        votingClosed = n < 3; // fewer than three members: equal split, nothing to vote
    }

    function members() external view returns (address[] memory) {
        return _members;
    }

    /// @notice Encrypted total this contract has paid to `member`.
    function paidTo(address member) external view returns (euint64) {
        return _paid[member];
    }

    /// @notice The most one member can give one teammate: 1.5 times an even share.
    function cap() public view returns (uint64) {
        return uint64((3 * POINTS) / (2 * (_members.length - 1)));
    }

    function agree() external onlyMember {
        if (agreed[msg.sender]) revert AlreadyDone();
        agreed[msg.sender] = true;
        ++agreedCount;
        emit Agreed(msg.sender);
    }

    /**
     * @param points One encrypted number per teammate, in member order, skipping yourself.
     * A ballot that breaks the rules counts as an even split, and nobody learns that it did.
     */
    function vote(externalEuint64[] calldata points, bytes calldata proof) external onlyMember {
        uint256 n = _members.length;
        if (votingClosed || block.timestamp >= votingDeadline || agreedCount != n) revert NotReady();
        if (voted[msg.sender]) revert AlreadyDone();
        if (points.length != n - 1) revert BadInput();

        euint64[] memory given = new euint64[](n - 1);
        ebool valid = FHE.asEbool(true);
        euint64 sum = FHE.asEuint64(0);
        uint64 limit = cap();
        for (uint256 i; i < n - 1; ++i) {
            given[i] = FHE.fromExternal(points[i], proof);
            valid = FHE.and(valid, FHE.le(given[i], limit));
            sum = FHE.add(sum, given[i]);
        }
        valid = FHE.and(valid, FHE.eq(sum, POINTS));

        euint64 even = FHE.asEuint64(POINTS / uint64(n - 1));
        uint256 self = _seat[msg.sender] - 1;
        uint256 k;
        for (uint256 i; i < n; ++i) {
            if (i == self) continue;
            _received[i] = FHE.add(_received[i], FHE.select(valid, given[k++], even));
            FHE.allowThis(_received[i]);
        }

        voted[msg.sender] = true;
        ++votedCount;
        emit Voted(msg.sender);
        if (votedCount == n) _close();
    }

    /// @notice After the deadline, missing votes count as an even split.
    function closeVoting() external onlyMember {
        if (votingClosed || block.timestamp < votingDeadline) revert NotReady();
        uint256 n = _members.length;
        uint64 even = POINTS / uint64(n - 1);
        for (uint256 v; v < n; ++v) {
            if (voted[_members[v]]) continue;
            for (uint256 i; i < n; ++i) {
                if (i == v) continue;
                _received[i] = FHE.add(_received[i], even);
                FHE.allowThis(_received[i]);
            }
        }
        _close();
    }

    function _close() private {
        votingClosed = true;
        emit VotingClosed();
    }

    /// @notice Splits whatever prize has arrived. Anyone can trigger it; nobody can change where it goes.
    function settle() external {
        if (!votingClosed) revert NotReady();
        uint256 rate = token.rate();
        uint256 units = prizeToken.balanceOf(address(this)) / rate;
        if (units > MAX_UNITS) units = MAX_UNITS;
        uint256 n = _members.length;
        if (units < n) revert NotReady();

        prizeToken.approve(address(token), units * rate);
        token.wrap(address(this), units * rate);

        uint64 base = uint64(n < 3 ? units / n : (units * equalPercent) / 100 / n);
        uint64 votePool = uint64(units - uint256(base) * n);
        for (uint256 i; i < n; ++i) {
            euint64 share = n < 3
                ? FHE.asEuint64(base)
                : FHE.add(FHE.div(FHE.mul(_received[i], votePool), POINTS * uint64(n)), base);
            address member = _members[i];
            FHE.allowTransient(share, address(token));
            token.confidentialTransfer(member, share);

            _paid[member] = FHE.add(_paid[member], share);
            FHE.allowThis(_paid[member]);
            FHE.allow(_paid[member], member);
        }
        totalPaid += units * rate;
        emit Settled(units * rate);
    }
}
