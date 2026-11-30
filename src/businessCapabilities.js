export const BUSINESS_CAPABILITY_CONTRACT = 'hapa.registry-business-capability.v1';

const FORBIDDEN_KEY = /(credential|secret|password|token|private[_-]?memory|memory[_-]?content|api[_-]?key)/i;
const LIFECYCLES = new Set(['draft', 'active', 'paused', 'retired']);

function text(value, max = 240) {
  return String(value ?? '').trim().slice(0, max);
}

function strings(value, maxItems = 100) {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.map((item) => text(item, 160)).filter(Boolean))].slice(0, maxItems).sort();
}

function permissions(value) {
  return strings(value, 50);
}

function assertNoPrivateKeys(value, path = 'business_capability_contract') {
  if (!value || typeof value !== 'object') return;
  for (const [key, child] of Object.entries(value)) {
    if (FORBIDDEN_KEY.test(key)) throw new Error(`Private field is not allowed in ${path}: ${key}`);
    assertNoPrivateKeys(child, `${path}.${key}`);
  }
}

function normalizeCapabilities(value) {
  if (!Array.isArray(value)) return [];
  const rows = value.map((row) => {
    if (typeof row === 'string') return { id: text(row, 160), version: '1.0.0', description: '', required_permissions: [] };
    return {
      id: text(row?.id || row?.capability, 160),
      version: text(row?.version || '1.0.0', 40),
      description: text(row?.description, 500),
      required_permissions: permissions(row?.required_permissions || row?.requiredPermissions)
    };
  }).filter((row) => row.id);
  rows.sort((a, b) => a.id.localeCompare(b.id) || a.version.localeCompare(b.version));
  return rows.slice(0, 100);
}

function normalizeEndpoints(value) {
  if (!Array.isArray(value)) return [];
  return value.map((row) => ({
    id: text(row?.id || row?.name, 160),
    url: text(row?.url, 500),
    method: text(row?.method || 'POST', 20).toUpperCase(),
    protocol: text(row?.protocol || 'https', 40),
    required_permissions: permissions(row?.required_permissions || row?.requiredPermissions)
  })).filter((row) => row.id && row.url).sort((a, b) => a.id.localeCompare(b.id)).slice(0, 100);
}

function normalizeShellRefs(value) {
  if (!Array.isArray(value)) return [];
  return value.map((row) => ({
    shell_id: text(row?.shell_id || row?.shellId, 160),
    node_id: text(row?.node_id || row?.nodeId || 'hapa-catalog-node', 160),
    scope_key: text(row?.scope_key || row?.scopeKey, 300),
    required_permissions: permissions(row?.required_permissions || row?.requiredPermissions)
  })).filter((row) => row.shell_id).sort((a, b) => a.shell_id.localeCompare(b.shell_id)).slice(0, 100);
}

export function normalizeBusinessCapabilityPatch(body = {}) {
  const source = body.business_capability_contract || body.businessCapabilityContract || body;
  assertNoPrivateKeys(source);
  const patch = {};
  if ('capabilities' in source) patch.business_capabilities = normalizeCapabilities(source.capabilities);
  if ('endpoints' in source) patch.business_endpoints = normalizeEndpoints(source.endpoints);
  if ('supported_action_types' in source || 'supportedActionTypes' in source) {
    patch.supported_action_types = strings(source.supported_action_types || source.supportedActionTypes);
  }
  if ('supported_artifact_types' in source || 'supportedArtifactTypes' in source) {
    patch.supported_artifact_types = strings(source.supported_artifact_types || source.supportedArtifactTypes);
  }
  if ('shell_refs' in source || 'shellRefs' in source) patch.shell_refs = normalizeShellRefs(source.shell_refs || source.shellRefs);
  if ('owner' in source) patch.business_owner = text(source.owner, 160);
  if ('lifecycle' in source) {
    const lifecycle = text(source.lifecycle, 40).toLowerCase();
    if (!LIFECYCLES.has(lifecycle)) throw new Error(`Unsupported business capability lifecycle: ${lifecycle}`);
    patch.business_lifecycle = lifecycle;
  }
  return patch;
}

const BUSINESS_EVENT_FIELDS = new Set([
  'business_capabilities', 'business_endpoints', 'supported_action_types',
  'supported_artifact_types', 'shell_refs', 'business_owner', 'business_lifecycle'
]);

function withoutBusinessFields(record) {
  return Object.fromEntries(Object.entries(record).filter(([key]) => !BUSINESS_EVENT_FIELDS.has(key)));
}

export function registryEventProjection(type, data) {
  if (type === 'agent.created' && data.agent) return { ...data, agent: withoutBusinessFields(data.agent) };
  if (type === 'agent.updated' && data.patch) return { ...data, patch: withoutBusinessFields(data.patch) };
  return data;
}

function allowed(row, granted) {
  return (row.required_permissions || []).every((permission) => granted.has(permission));
}

export function businessCapabilityProjection(agent, granted = new Set()) {
  return {
    contract: BUSINESS_CAPABILITY_CONTRACT,
    agent_id: agent.agent_id,
    name: agent.name,
    owner: agent.business_owner || '',
    lifecycle: agent.business_lifecycle || 'draft',
    capabilities: (agent.business_capabilities || []).filter((row) => allowed(row, granted)),
    endpoints: (agent.business_endpoints || []).filter((row) => allowed(row, granted)),
    supported_action_types: [...(agent.supported_action_types || [])],
    supported_artifact_types: [...(agent.supported_artifact_types || [])],
    shell_refs: (agent.shell_refs || []).filter((row) => allowed(row, granted))
  };
}

export function publicAgentProjection(agent, granted = new Set()) {
  return { ...agent, business_capability_contract: businessCapabilityProjection(agent, granted),
    business_capabilities: undefined, business_endpoints: undefined, supported_action_types: undefined,
    supported_artifact_types: undefined, shell_refs: undefined, business_owner: undefined, business_lifecycle: undefined,
    business_capabilities_json: undefined, business_endpoints_json: undefined, supported_action_types_json: undefined,
    supported_artifact_types_json: undefined, shell_refs_json: undefined };
}

function includes(haystack, needle) {
  return String(haystack || '').toLowerCase().includes(String(needle || '').toLowerCase());
}

export function searchBusinessCapabilities(agents, query = {}, granted = new Set()) {
  const q = text(query.q, 160).toLowerCase();
  const capability = text(query.capability, 160);
  const actionType = text(query.action_type || query.actionType, 160);
  const artifactType = text(query.artifact_type || query.artifactType, 160);
  return agents.map((agent) => businessCapabilityProjection(agent, granted)).filter((row) => {
    if (row.lifecycle === 'retired') return false;
    if (capability && !row.capabilities.some((item) => item.id === capability)) return false;
    if (actionType && !row.supported_action_types.includes(actionType)) return false;
    if (artifactType && !row.supported_artifact_types.includes(artifactType)) return false;
    if (!q) return true;
    return [row.agent_id, row.name, row.owner, ...row.capabilities.map((item) => item.id),
      ...row.supported_action_types, ...row.supported_artifact_types, ...row.shell_refs.map((item) => item.shell_id)]
      .some((value) => includes(value, q));
  }).sort((a, b) => a.agent_id.localeCompare(b.agent_id));
}
