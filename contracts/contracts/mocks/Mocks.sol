// SPDX-License-Identifier: BSD-3-Clause-Clear
pragma solidity ^0.8.27;

import {FHE, euint64, externalEuint64} from "@fhevm/solidity/lib/FHE.sol";
import {ZamaMultiChainConfig} from "@fhevm/solidity/config/ZamaConfig.sol";

/// @dev Local tests only. On BNB testnet the app uses Zama's deployed mock tokens.
contract MockUSDC {
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;

    function mint(address to, uint256 amount) external {
        balanceOf[to] += amount;
    }

    function approve(address spender, uint256 amount) external returns (bool) {
        allowance[msg.sender][spender] = amount;
        return true;
    }

    function transfer(address to, uint256 amount) external returns (bool) {
        balanceOf[msg.sender] -= amount;
        balanceOf[to] += amount;
        return true;
    }

    function transferFrom(address from, address to, uint256 amount) external returns (bool) {
        allowance[from][msg.sender] -= amount;
        balanceOf[from] -= amount;
        balanceOf[to] += amount;
        return true;
    }
}

contract MockWrapper is ZamaMultiChainConfig {
    MockUSDC private immutable _underlying;
    mapping(address => euint64) private _balances;

    constructor(MockUSDC underlying_) {
        _underlying = underlying_;
    }

    function underlying() external view returns (address) {
        return address(_underlying);
    }

    function rate() external pure returns (uint256) {
        return 1;
    }

    function confidentialBalanceOf(address account) external view returns (euint64) {
        return _balances[account];
    }

    function wrap(address to, uint256 amount) external returns (euint64 minted) {
        _underlying.transferFrom(msg.sender, address(this), amount);
        minted = FHE.asEuint64(uint64(amount));
        _set(to, FHE.add(_balances[to], minted));
    }

    function confidentialTransfer(address to, euint64 amount) external returns (euint64 sent) {
        require(FHE.isSenderAllowed(amount), "not allowed");
        sent = FHE.select(FHE.le(amount, _balances[msg.sender]), amount, FHE.asEuint64(0));
        _set(msg.sender, FHE.sub(_balances[msg.sender], sent));
        _set(to, FHE.add(_balances[to], sent));
        FHE.allowTransient(sent, msg.sender);
    }

    mapping(bytes32 => address) private _unwraps;

    event UnwrapRequested(address indexed receiver, bytes32 indexed unwrapRequestId, euint64 amount);

    /// @dev Same shape as Zama's wrapper: take it out privately, then publish the amount to finish.
    function unwrap(address from, address to, externalEuint64 amount, bytes calldata proof) external returns (bytes32 id) {
        require(from == msg.sender, "not yours");
        euint64 wanted = FHE.fromExternal(amount, proof);
        euint64 taken = FHE.select(FHE.le(wanted, _balances[from]), wanted, FHE.asEuint64(0));
        _set(from, FHE.sub(_balances[from], taken));
        FHE.makePubliclyDecryptable(taken);
        id = euint64.unwrap(taken);
        _unwraps[id] = to;
        emit UnwrapRequested(to, id, taken);
    }

    function finalizeUnwrap(bytes32 id, uint64 cleartext, bytes calldata decryptionProof) external {
        address to = _unwraps[id];
        require(to != address(0), "unknown request");
        delete _unwraps[id];
        bytes32[] memory handles = new bytes32[](1);
        handles[0] = id;
        FHE.checkSignatures(handles, abi.encode(cleartext), decryptionProof);
        _underlying.transfer(to, cleartext);
    }

    function _set(address account, euint64 value) private {
        _balances[account] = value;
        FHE.allowThis(value);
        FHE.allow(value, account);
    }
}
