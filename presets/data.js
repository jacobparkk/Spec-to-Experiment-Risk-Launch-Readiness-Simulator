// Classic script so file:// works without fetch or a module loader.
const presets = [
  {
    name:'SaaS Billing Change', match:/bill|invoic|pric|payment|subscription|checkout|plan upgrade/i,
    spec:'Move existing monthly subscribers to a new usage-based billing model. Show a cost preview before confirmation and apply the new rate at the next renewal.\n\nStart with self-serve accounts in the US. Keep the current billing flow available for rollback.',
    cuts:'Annual contracts, negotiated pricing and multi-currency invoices',
    kpi:'Paid renewal rate', base:82, traffic:4500,
    risks:['Double charge on retry','Replay a payment with the same idempotency key.','Missing usage history','Show the base fee and explain when usage appears.','Cached price mismatch','Invalidate quotes on plan changes.','Unauthorized plan change','Verify billing admin rights at confirmation.','Trial credit farming','Limit credits by verified organization.','Renewal date drift','Check month-end renewals in local time.']
  },
  {
    name:'AI Auto-Reply Default', match:/\bai\b|auto(matic)?.?repl(y|ies)|chatbot|assistant|llm|generative/i,
    spec:'Enable automatic replies for low-risk support requests. Route sensitive topics and low-confidence answers to a human. Add an opt-out to the inbox.',
    cuts:'Regulated accounts, refunds and non-English threads', kpi:'First-contact resolution',base:53,traffic:8000,
    risks:['Disclosure in generated reply','Redact private fields before generation.','Empty knowledge base','Hand off to an agent.','Outdated policy answer','Expire retrieved documents on update.','Cross-team retrieval','Apply mailbox permissions to sources.','Prompt injection','Test hostile instructions in tickets.','Reply loop','Suppress automated senders.']
  },
  {
    name:'Onboarding Flow Update',match:/setup wizard|onboard|sign.?up|activat|welcome|tutorial/i,
    spec:'Replace the setup wizard with a three-step checklist for new workspaces. Let users skip setup and resume from the dashboard.',
    cuts:'Existing workspaces and mobile setup',kpi:'Seven-day activation',base:34,traffic:3200,
    risks:['Setup progress lost','Verify resume after sign-out.','Empty template gallery','Offer a blank project.','Stale checklist','Refresh progress across tabs.','Member sees admin steps','Hide restricted actions.','Invite spam','Rate limit invites.','Keyboard trap','Test focus order and skip link.']
  },
  {
    name:'Permissions/RBAC Change',match:/rbac|access|role|permission|admin|authoriz/i,
    spec:'Introduce a scoped editor role. Migrate existing editors to project-level grants and show admins a preview of effective permissions.',
    cuts:'Custom roles and automatic guest migration',kpi:'Successful authorized edits',base:91,traffic:2000,
    risks:['Privilege escalation','Deny writes outside granted projects.','No active grants','Show a request-access action.','Stale role cache','Revoke sessions on downgrade.','Owner lockout','Protect the last owner.','Forged role assignment','Validate grants on the server.','Audit gap','Record actor and grant changes.']
  },
  {
    name:'Custom spec',match:/$^/,spec:'',cuts:'',kpi:'Task completion rate',base:40,traffic:3000,
    risks:['Critical path fails','Verify the main task end to end.','Empty state','Provide a recovery action.','Stale cache','Invalidate affected records.','Permission regression','Test restricted roles.','Abuse vector','Limit repeated submissions.','Mobile layout','Verify long labels at narrow widths.']
  }
]
