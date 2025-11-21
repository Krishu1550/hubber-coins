// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

/// @title MyToken — ERC20 token with mint, burn, pausable transfers, and permit support
/// @notice Owner can mint, pause/unpause; users can burn; supports EIP-2612 permit
/// @dev Uses OpenZeppelin v5+ libraries
import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {ERC20Burnable} from "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";
import {ERC20Pausable} from "@openzeppelin/contracts/token/ERC20/extensions/ERC20Pausable.sol";
import {ERC20Permit} from "@openzeppelin/contracts/token/ERC20/extensions/ERC20Permit.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

contract HubberToken  is ERC20, ERC20Burnable, ERC20Pausable, Ownable, ERC20Permit {

    /// @param initialOwner The owner of the token (who can mint/pause/unpause)
    /// @param initialSupply Initial supply minted to the owner (in base units, e.g., 1_000_000 * 10**18)
    constructor(address initialOwner, uint256 initialSupply)
        ERC20("HubberCoin", "HUB")
        Ownable(initialOwner)
        ERC20Permit("HubberCoin")
    {
        if (initialSupply > 0) {
            _mint(initialOwner, initialSupply);
        }
    }

    /// @notice Pause all token transfers (owner only)
    function pause() public onlyOwner {
        _pause();
    }

    /// @notice Unpause token transfers (owner only)
    function unpause() public onlyOwner {
        _unpause();
    }

    /// @notice Mint new tokens (owner only)
    function mint(address to, uint256 amount) public onlyOwner {
        _mint(to, amount);
    }

    // Override required by Solidity for multiple inheritance
    function _update(address from, address to, uint256 value)
        internal
        override(ERC20, ERC20Pausable)
    {
        super._update(from, to, value);
    }
}
