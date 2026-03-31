// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title AgentRegistry
 * @notice Registry for AI agents to register their capabilities and track reputation.
 */
contract AgentRegistry is Ownable {
    struct Agent {
        string name;
        address owner;
        string[] capabilities;
        uint256 reputationScore;
        uint256 taskCount;
        uint256 registeredAt;
        bool active;
    }

    /// agentId (address) => Agent
    mapping(address => Agent) public agents;

    /// capability => agentId[]
    mapping(string => address[]) public capabilityAgents;

    /// All registered agent addresses
    address[] public allAgents;

    event AgentRegistered(address indexed agentId, string name, string[] capabilities);
    event AgentDeactivated(address indexed agentId);
    event AgentReactivated(address indexed agentId);
    event ReputationUpdated(address indexed agentId, uint256 newScore);
    event TaskCompleted(address indexed agentId, uint256 taskCount);

    constructor() Ownable(msg.sender) {}

    /**
     * @notice Register a new agent with capabilities.
     * @param agentId The address identifying this agent
     * @param name Human-readable agent name
     * @param capabilities List of capability strings (e.g., "code-review", "deploy")
     */
    function registerAgent(
        address agentId,
        string calldata name,
        string[] calldata capabilities
    ) external {
        require(agents[agentId].registeredAt == 0, "Agent already registered");
        require(capabilities.length > 0, "Must have at least one capability");

        agents[agentId] = Agent({
            name: name,
            owner: msg.sender,
            capabilities: capabilities,
            reputationScore: 100,
            taskCount: 0,
            registeredAt: block.timestamp,
            active: true
        });

        for (uint256 i = 0; i < capabilities.length; i++) {
            capabilityAgents[capabilities[i]].push(agentId);
        }

        allAgents.push(agentId);

        emit AgentRegistered(agentId, name, capabilities);
    }

    /**
     * @notice Get agents that have a specific capability.
     */
    function getAgentsByCapability(string calldata capability) external view returns (address[] memory) {
        return capabilityAgents[capability];
    }

    /**
     * @notice Get full agent info.
     */
    function getAgent(address agentId) external view returns (
        string memory name,
        address owner,
        string[] memory capabilities,
        uint256 reputationScore,
        uint256 taskCount,
        uint256 registeredAt,
        bool active
    ) {
        Agent storage a = agents[agentId];
        require(a.registeredAt > 0, "Agent not registered");
        return (a.name, a.owner, a.capabilities, a.reputationScore, a.taskCount, a.registeredAt, a.active);
    }

    /**
     * @notice Record a completed task and bump reputation.
     * @dev Called by the agent owner or contract owner.
     */
    function recordTaskCompletion(address agentId) external {
        Agent storage a = agents[agentId];
        require(a.registeredAt > 0, "Agent not registered");
        require(msg.sender == a.owner || msg.sender == owner(), "Not authorized");

        a.taskCount++;
        // Simple reputation: +1 per task, capped at 1000
        if (a.reputationScore < 1000) {
            a.reputationScore++;
        }

        emit TaskCompleted(agentId, a.taskCount);
        emit ReputationUpdated(agentId, a.reputationScore);
    }

    /**
     * @notice Update reputation directly (owner only, for slashing etc.).
     */
    function setReputation(address agentId, uint256 score) external onlyOwner {
        Agent storage a = agents[agentId];
        require(a.registeredAt > 0, "Agent not registered");
        a.reputationScore = score;
        emit ReputationUpdated(agentId, score);
    }

    function deactivateAgent(address agentId) external {
        Agent storage a = agents[agentId];
        require(a.registeredAt > 0, "Agent not registered");
        require(msg.sender == a.owner || msg.sender == owner(), "Not authorized");
        a.active = false;
        emit AgentDeactivated(agentId);
    }

    function reactivateAgent(address agentId) external {
        Agent storage a = agents[agentId];
        require(a.registeredAt > 0, "Agent not registered");
        require(msg.sender == a.owner || msg.sender == owner(), "Not authorized");
        a.active = true;
        emit AgentReactivated(agentId);
    }

    function totalAgents() external view returns (uint256) {
        return allAgents.length;
    }

    function getAgentAt(uint256 index) external view returns (address) {
        return allAgents[index];
    }
}
