#!/usr/bin/env python3
"""Audit FK/constraint/index evidence without promoting legacy SQL into a baseline."""
import json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SB = ROOT / 'supabase'
base = json.loads((SB / 'FRESH_BASELINE_CONTRACT_V1.json').read_text())
columns = json.loads((SB / 'FRESH_DATABASE_COLUMN_CONTRACT.json').read_text())
tables = sorted(base['tables'])

patterns = [
    re.compile(r'(?is)([\w.\"]+)\s+[^,\n]*?\breferences\s+([\w.\"]+)\s*\(([^)]+)\)([^,\n]*)'),
    re.compile(r'(?is)(?:constraint\s+[\w\"]+\s+)?foreign\s+key\s*\(([^)]+)\)\s*references\s+([\w.\"]+)\s*\(([^)]+)\)([^,\n]*)'),
]

def scan(folder, status):
    out=[]
    if not folder.exists(): return out
    for path in sorted(folder.glob('*.sql')):
        sql=path.read_text(errors='ignore')
        # Inline column REFERENCES clauses. Keep source location and delete action verbatim.
        for m in patterns[0].finditer(sql):
            col, target, target_col, tail = [x.strip() for x in m.groups()]
            # Avoid matching table names/DDL noise; this pattern is intentionally limited to a column token.
            if not re.fullmatch(r'[\w\"]+', col): continue
            line=sql.count('\n',0,m.start())+1
            out.append({'source_status':status,'file':path.name,'line':line,'column':col.strip('"'),
                        'references_table':target.strip('"'),'references_column':target_col.strip().strip('"'),
                        'on_delete':(re.search(r'(?i)on\s+delete\s+(cascade|restrict|set\s+null|set\s+default|no\s+action)',tail) or [None,None])[1]})
        # Table-level FK clauses.
        for m in patterns[1].finditer(sql):
            cols, target, target_cols, tail = [x.strip() for x in m.groups()]
            line=sql.count('\n',0,m.start())+1
            out.append({'source_status':status,'file':path.name,'line':line,'column':cols,
                        'references_table':target.strip('"'),'references_column':target_cols.strip().strip('"'),
                        'on_delete':(re.search(r'(?i)on\s+delete\s+(cascade|restrict|set\s+null|set\s+default|no\s+action)',tail) or [None,None])[1]})
    return out

active=scan(SB/'migrations','active_incremental_not_baseline')
legacy=scan(SB/'migrations-legacy-quarantine','quarantined_historical_not_approved')
# De-duplicate overlapping parser hits.
def dedupe(rows):
    seen=set(); result=[]
    for x in rows:
        k=tuple(x.items())
        if k not in seen: seen.add(k); result.append(x)
    return result
active,legacy=dedupe(active),dedupe(legacy)
col_count=sum(len(v.get('columns',{})) for v in base['tables'].values())
report={
 'contract_version':1,
 'generated_on':'2027-01-02',
 'purpose':'Evidence-backed shared database integrity review. This is not deployable SQL and does not authorize adoption of quarantined migrations.',
 'frontend_table_count':len(tables),
 'frontend_column_count':col_count,
 'tables_requiring_primary_key_review':tables,
 'active_incremental_foreign_key_evidence':active,
 'quarantined_historical_foreign_key_evidence':legacy,
 'active_fk_evidence_count':len(active),
 'quarantined_fk_evidence_count':len(legacy),
 'unresolved_requirements':[
  'Every frontend table needs an explicitly reviewed primary key and stable identity semantics.',
  'Every relationship needs a reviewed target, column type match, nullability, uniqueness and ON DELETE behavior.',
  'Every FK needs an index where justified by referencing-side query and delete/update workload.',
  'Uniqueness and CHECK constraints must encode verified product invariants, not guessed UI assumptions.',
  'Timestamp ownership and update semantics must be consistent and server-managed where security or ordering depends on them.',
  'Account erasure must define dependency ordering and retention exceptions before any CASCADE is approved.',
  'Quarantined historical FK evidence is research input only and must not be copied into the clean baseline without independent review.'
 ],
 'deployment_gate':'NO-GO: the clean baseline is not complete; this audit does not generate or apply migrations.'
}
out=SB/'FRESH_DATABASE_INTEGRITY_CONTRACT_V1.json'
out.write_text(json.dumps(report,indent=2)+'\n')
md=ROOT/'SPIKE_PHASE2_DATABASE_INTEGRITY_2027-01-02.md'
md.write_text(f'''# SPIKE Phase Two — shared database integrity review\n\nStatus: **contract review completed; implementation remains open**.\n\n- Frontend tables reviewed: **{len(tables)}**\n- Evidence-backed frontend column references: **{col_count}**\n- FK clauses found in active incremental migrations: **{len(active)}**\n- FK clauses found in quarantined historical SQL: **{len(legacy)}**\n- Deployment gate: **NO-GO**\n\n## Scope\n\nThis pass records primary-key, foreign-key, uniqueness, CHECK, index, timestamp and account-erasure dependency requirements. It deliberately does not infer SQL types or cardinalities from frontend query syntax.\n\n## Important interpretation\n\nActive migration FK clauses are incremental evidence, not a complete baseline. Quarantined historical FK clauses are explicitly non-authoritative research material and are not promoted into active migrations. The full evidence is in `supabase/FRESH_DATABASE_INTEGRITY_CONTRACT_V1.json`.\n\n## Remaining implementation gates\n\n1. Resolve exact SQL types, nullability, defaults and primary keys for every table.\n2. Review every FK target and ON DELETE action, especially profile/account erasure paths.\n3. Add required uniqueness and CHECK constraints from verified business invariants.\n4. Add workload-justified indexes for FK and common access paths.\n5. Standardize server-managed `created_at` / `updated_at` semantics and test trigger behavior.\n6. Validate the complete schema on a disposable clean PostgreSQL/Supabase instance before any remote deployment.\n\nNo remote database, Auth, Storage, Realtime, secrets or production configuration was changed in this pass.\n''')
print(json.dumps({'report':str(out),'markdown':str(md),'frontend_tables':len(tables),'frontend_columns':col_count,'active_fk_evidence':len(active),'quarantined_fk_evidence':len(legacy)}))
