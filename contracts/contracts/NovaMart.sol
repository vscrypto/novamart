// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;
contract NovaMart {
  struct Listing { address seller; string title; string desc; uint256 price; bool sold; uint256 listedAt; }
  Listing[] public listings;
  mapping(address => uint256[]) private _myListings;
  uint256 public feeBps = 250;
  address public owner;
  event Listed(uint256 indexed id, address seller, uint256 price);
  event Sold(uint256 indexed id, address buyer);
  constructor() { owner = msg.sender; }
  function list(string calldata title, string calldata desc, uint256 price) external returns (uint256) {
    require(price > 0); uint256 id = listings.length;
    listings.push(Listing(msg.sender, title, desc, price, false, block.timestamp));
    _myListings[msg.sender].push(id); emit Listed(id, msg.sender, price); return id;
  }
  function buy(uint256 id) external payable {
    Listing storage l = listings[id];
    require(!l.sold && msg.value >= l.price, "invalid"); l.sold = true;
    uint256 fee = (msg.value * feeBps) / 10000;
    payable(l.seller).transfer(msg.value - fee);
    if (fee > 0) payable(owner).transfer(fee);
    emit Sold(id, msg.sender);
  }
  function getMyListings() external view returns (uint256[] memory) { return _myListings[msg.sender]; }
  function totalListings() external view returns (uint256) { return listings.length; }
}