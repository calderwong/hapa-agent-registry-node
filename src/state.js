export function createEmptyState() {
  return {
    agentsById: new Map()
  };
}

export function listAgents(state) {
  const agents = Array.from(state.agentsById.values());
  agents.sort((a, b) => a.agent_id.localeCompare(b.agent_id));
  return agents;
}

export function getAgent(state, agentId) {
  return state.agentsById.get(agentId) || null;
}
