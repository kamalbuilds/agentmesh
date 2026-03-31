// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title AgentReceipt (ERC-8004)
 * @notice On-chain verifiable receipts for multi-agent task execution.
 * Each receipt is minted as an ERC-721 NFT for composability and provenance.
 */
contract AgentReceipt is ERC721, Ownable {
    uint256 private _nextTokenId;

    struct Receipt {
        address agentId;
        bytes32 taskId;
        string actionType;
        bytes32 inputHash;
        bytes32 outputHash;
        uint256 timestamp;
        bytes metadata;
    }

    /// tokenId => Receipt
    mapping(uint256 => Receipt) public receipts;

    /// taskId => tokenId[]
    mapping(bytes32 => uint256[]) public taskReceipts;

    /// agentId => tokenId[]
    mapping(address => uint256[]) public agentReceipts;

    event ReceiptMinted(
        uint256 indexed tokenId,
        address indexed agentId,
        bytes32 indexed taskId,
        string actionType,
        bytes32 inputHash,
        bytes32 outputHash,
        uint256 timestamp
    );

    constructor() ERC721("AgentMesh Receipt", "AMRX") Ownable(msg.sender) {}

    /**
     * @notice Mint a new execution receipt.
     * @dev Anyone can mint receipts (agents self-report). Verification is off-chain.
     */
    function mintReceipt(
        address agentId,
        bytes32 taskId,
        string calldata actionType,
        bytes32 inputHash,
        bytes32 outputHash,
        bytes calldata metadata
    ) external returns (uint256 tokenId) {
        tokenId = _nextTokenId++;
        _mint(msg.sender, tokenId);

        receipts[tokenId] = Receipt({
            agentId: agentId,
            taskId: taskId,
            actionType: actionType,
            inputHash: inputHash,
            outputHash: outputHash,
            timestamp: block.timestamp,
            metadata: metadata
        });

        taskReceipts[taskId].push(tokenId);
        agentReceipts[agentId].push(tokenId);

        emit ReceiptMinted(
            tokenId,
            agentId,
            taskId,
            actionType,
            inputHash,
            outputHash,
            block.timestamp
        );
    }

    /// @notice Get a receipt by tokenId
    function getReceipt(uint256 tokenId) external view returns (Receipt memory) {
        require(tokenId < _nextTokenId, "Receipt does not exist");
        return receipts[tokenId];
    }

    /// @notice Get all receipt IDs for a task
    function getTaskReceipts(bytes32 taskId) external view returns (uint256[] memory) {
        return taskReceipts[taskId];
    }

    /// @notice Get all receipt IDs for an agent
    function getAgentReceipts(address agentId) external view returns (uint256[] memory) {
        return agentReceipts[agentId];
    }

    /// @notice Total receipts minted
    function totalReceipts() external view returns (uint256) {
        return _nextTokenId;
    }
}
