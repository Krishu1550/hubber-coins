require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();


const { API_URL, PRIVATE_KEY } = process.env;

module.exports = {
  solidity: "0.8.27",
  networks: {
    sepolia: {
      url: API_URL,
      accounts: PRIVATE_KEY ? [`0x${PRIVATE_KEY}`] : [],
    },
  },
};

//0x0C0385592283d6852B4D1a65e589dE2486E76D0c