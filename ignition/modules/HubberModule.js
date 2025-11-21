const { buildModule } = require("@nomicfoundation/hardhat-ignition/modules");

// Initial supply: 1 million HUB tokens (18 decimals)
const initialSupply = 1000000 * 10**18
 ;
const initialOwner = "0xfab76683e3ce62b6a50d90a14c45164c5958332e";

module.exports = buildModule("HubberModule", (m) => {
  

  // Deploy the contract with deployer as owner and initial supply
  const hubberToken = m.contract("HubberToken", [
    initialOwner,   // initialOwner
    initialSupply      // initialSupply
  ],
  { proxy: false }  

);

  return { hubberToken };
});
