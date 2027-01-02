#!/usr/bin/env python3
"""Read-only coverage audit: frontend database contract vs active migration SQL."""
import json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SB = ROOT / 'supabase'
INV = json.loads((SB / 'SPIKE_DATABASE_CONTRACT_INVENTORY.json').read_text())
files = sorted((SB / 'migrations').glob('*.sql'))
tables, functions = set(), set()
counts = {'policies': 0, 'triggers': 0, 'indexes': 0}
for path in files:
    sql = path.read_text(errors='replace')
    tables.update(re.findall(r'create\s+table\s+(?:if\s+not\s+exists\s+)?(?:public|private)\.([\w]+)', sql, re.I))
    functions.update(re.findall(r'create\s+(?:or\s+replace\s+)?function\s+(?:public|private)\.([\w]+)', sql, re.I))
    counts['policies'] += len(re.findall(r'create\s+policy\b', sql, re.I))
    counts['triggers'] += len(re.findall(r'create\s+trigger\b', sql, re.I))
    counts['indexes'] += len(re.findall(r'create\s+(?:unique\s+)?index\b', sql, re.I))

req_tables = set(INV['table_references'])
req_functions = set(INV['rpc_references'])
result = {
    'migration_files': len(files),
    'frontend_table_references': len(req_tables),
    'frontend_rpc_references': len(req_functions),
    'active_migration_table_definitions': sorted(tables),
    'frontend_tables_with_active_ddl': sorted(req_tables & tables),
    'frontend_tables_missing_active_ddl': sorted(req_tables - tables),
    'active_migration_function_definitions_matching_frontend_rpc': sorted(req_functions & functions),
    'frontend_rpcs_missing_active_ddl': sorted(req_functions - functions),
    'active_migration_function_definition_count': len(functions),
    'active_migration_policy_count': counts['policies'],
    'active_migration_trigger_count': counts['triggers'],
    'active_migration_index_count': counts['indexes'],
}
print(json.dumps(result, indent=2))
assert len(req_tables) == 26, 'Frontend table inventory drifted'
assert len(req_functions) == 74, 'Frontend RPC inventory drifted'
assert len(req_tables - tables) == 23, 'Review changed: table coverage must be re-audited'
assert len(req_functions - functions) == 52, 'Review changed: RPC coverage must be re-audited'
