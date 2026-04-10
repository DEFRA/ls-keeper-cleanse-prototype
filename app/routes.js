//
// For guidance on how to create routes see:
// https://prototype-kit.service.gov.uk/docs/create-routes
//

const govukPrototypeKit = require('govuk-prototype-kit')
const router = govukPrototypeKit.requests.setupRouter()

const { issues, teamMembers, issueRules } = require('./data/mock-data')

// Store issues in memory so mutations persist during the session
let issueData = JSON.parse(JSON.stringify(issues))

// Helper: current user (simulated)
function currentUser(req) {
  const userId = req.session.data['current-user'] || 'sarah.jones'
  return teamMembers.find(m => m.id === userId) || teamMembers[0]
}

// Helper: format date for display
function formatDate(isoString) {
  if (!isoString) return ''
  const d = new Date(isoString)
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

function formatDateTime(isoString) {
  if (!isoString) return ''
  const d = new Date(isoString)
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

// Helper: add history entry
function addHistory(issue, action, detail, performedBy) {
  if (!issue.history) issue.history = []
  issue.history.push({
    action,
    detail,
    performedBy,
    timestamp: new Date().toISOString()
  })
}

// ══════════════════════════════════════════════════════════════
// Home redirect → Backlog
// ══════════════════════════════════════════════════════════════
router.get('/', (req, res) => {
  res.redirect('/backlog')
})

// ══════════════════════════════════════════════════════════════
// Backlog — unresolved issues not yet archived
// ══════════════════════════════════════════════════════════════
router.get('/backlog', (req, res) => {
  const user = currentUser(req)
  const page = parseInt(req.query.page) || 1
  const pageSize = 25
  const search = (req.query.search || '').trim()
  const filterIssueCode = req.query.issueCode || ''
  const filterRuleCode = req.query.ruleCode || ''
  const filterCounty = req.query.county || ''

  // Backlog = everything NOT resolved and NOT archived
  let filtered = issueData.filter(i =>
    i.resolutionStatus !== 'Resolved' && !i.isArchived
  )

  // Search across CPH, issue ID, LID, location
  if (search) {
    const s = search.toLowerCase()
    filtered = filtered.filter(i =>
      i.id.toLowerCase().includes(s) ||
      i.cph.toLowerCase().includes(s) ||
      (i.ctsLidFullIdentifier && i.ctsLidFullIdentifier.toLowerCase().includes(s)) ||
      i.locationName.toLowerCase().includes(s) ||
      i.description.toLowerCase().includes(s)
    )
  }
  if (filterIssueCode) {
    filtered = filtered.filter(i => i.issueCode === filterIssueCode)
  }
  if (filterRuleCode) {
    filtered = filtered.filter(i => i.ruleCode === filterRuleCode)
  }
  if (filterCounty) {
    filtered = filtered.filter(i => i.county === filterCounty)
  }

  const totalCount = filtered.length
  const totalPages = Math.ceil(totalCount / pageSize)
  const startIndex = (page - 1) * pageSize
  const paginatedIssues = filtered
    .sort((a, b) => new Date(b.createdAtUtc) - new Date(a.createdAtUtc))
    .slice(startIndex, startIndex + pageSize)

  // Dropdown options drawn from full backlog (not filtered subset)
  const allBacklog = issueData.filter(i => i.resolutionStatus !== 'Resolved' && !i.isArchived)
  const issueCodeOptions = [...new Set(allBacklog.map(i => i.issueCode))].sort()
  const ruleCodeOptions = [...new Set(allBacklog.map(i => i.ruleCode))].sort()
  const countyOptions = [...new Set(allBacklog.map(i => i.county))].sort()

  // Summary counts for the backlog header
  const inWorkspaceCount = issueData.filter(i =>
    (i.resolutionStatus === 'Todo' || i.resolutionStatus === 'InProgress') && !i.isArchived
  ).length

  res.render('backlog', {
    user,
    issues: paginatedIssues,
    totalCount,
    page,
    totalPages,
    pageSize,
    startIndex,
    search,
    filterIssueCode,
    filterRuleCode,
    filterCounty,
    issueCodeOptions,
    ruleCodeOptions,
    countyOptions,
    inWorkspaceCount,
    formatDate,
    formatDateTime
  })
})

// Commit issues to workspace (bulk from backlog)
router.post('/backlog/commit', (req, res) => {
  const selectedIds = req.body.selectedIssues
  const user = currentUser(req)
  if (selectedIds) {
    const ids = Array.isArray(selectedIds) ? selectedIds : [selectedIds]
    ids.forEach(id => {
      const issue = issueData.find(i => i.id === id)
      if (issue && issue.resolutionStatus === 'None') {
        issue.resolutionStatus = 'Todo'
        issue.lastUpdatedAtUtc = new Date().toISOString()
        addHistory(issue, 'Moved to workspace', 'Status changed from Backlog to To do', user.name)
      }
    })
  }
  res.redirect('/workspace')
})

// ══════════════════════════════════════════════════════════════
// Workspace — Kanban board (To do / In progress / Resolved)
// ══════════════════════════════════════════════════════════════
router.get('/workspace', (req, res) => {
  const user = currentUser(req)
  const filterAssignee = req.query.assignee || ''
  const filterIssueCode = req.query.issueCode || ''

  // Workspace = in workspace AND not archived
  let workspaceIssues = issueData.filter(i =>
    !i.isArchived && (
      i.resolutionStatus === 'Todo' ||
      i.resolutionStatus === 'InProgress' ||
      (i.resolutionStatus === 'Resolved')
    ) && i.resolutionStatus !== 'None'
  )

  if (filterAssignee) {
    workspaceIssues = workspaceIssues.filter(i => i.assignedTo === filterAssignee)
  }
  if (filterIssueCode) {
    workspaceIssues = workspaceIssues.filter(i => i.issueCode === filterIssueCode)
  }

  const todoIssues = workspaceIssues.filter(i => i.resolutionStatus === 'Todo')
    .sort((a, b) => new Date(b.lastUpdatedAtUtc) - new Date(a.lastUpdatedAtUtc))
  const inProgressIssues = workspaceIssues.filter(i => i.resolutionStatus === 'InProgress')
    .sort((a, b) => new Date(b.lastUpdatedAtUtc) - new Date(a.lastUpdatedAtUtc))
  const resolvedIssues = workspaceIssues.filter(i => i.resolutionStatus === 'Resolved' && !i.isArchived)
    .sort((a, b) => new Date(b.lastUpdatedAtUtc) - new Date(a.lastUpdatedAtUtc))

  const issueCodeOptions = [...new Set(workspaceIssues.map(i => i.issueCode))].sort()

  res.render('workspace', {
    user,
    todoIssues,
    inProgressIssues,
    resolvedIssues,
    filterAssignee,
    filterIssueCode,
    teamMembers,
    issueCodeOptions,
    formatDate,
    formatDateTime
  })
})

// Archive resolved issues from workspace (bulk)
router.post('/workspace/archive', (req, res) => {
  const selectedIds = req.body.selectedIssues
  const user = currentUser(req)
  if (selectedIds) {
    const ids = Array.isArray(selectedIds) ? selectedIds : [selectedIds]
    ids.forEach(id => {
      const issue = issueData.find(i => i.id === id)
      if (issue && issue.resolutionStatus === 'Resolved' && !issue.isArchived) {
        issue.isArchived = true
        issue.archivedAtUtc = new Date().toISOString()
        issue.lastUpdatedAtUtc = new Date().toISOString()
        addHistory(issue, 'Archived', 'Moved to archive', user.name)
      }
    })
  }
  res.redirect('/workspace')
})

// ══════════════════════════════════════════════════════════════
// Archive — resolved + archived issues
// ══════════════════════════════════════════════════════════════
router.get('/archive', (req, res) => {
  const user = currentUser(req)
  const page = parseInt(req.query.page) || 1
  const pageSize = 25
  const search = (req.query.search || '').trim()
  const filterIssueCode = req.query.issueCode || ''
  const filterResolution = req.query.resolution || ''

  let filtered = issueData.filter(i => i.isArchived)

  if (search) {
    const s = search.toLowerCase()
    filtered = filtered.filter(i =>
      i.id.toLowerCase().includes(s) ||
      i.cph.toLowerCase().includes(s) ||
      (i.ctsLidFullIdentifier && i.ctsLidFullIdentifier.toLowerCase().includes(s)) ||
      i.locationName.toLowerCase().includes(s)
    )
  }
  if (filterIssueCode) {
    filtered = filtered.filter(i => i.issueCode === filterIssueCode)
  }
  if (filterResolution === 'ignored') {
    filtered = filtered.filter(i => i.isIgnored)
  } else if (filterResolution === 'fixed') {
    filtered = filtered.filter(i => !i.isIgnored)
  }

  const totalCount = filtered.length
  const totalPages = Math.ceil(totalCount / pageSize)
  const startIndex = (page - 1) * pageSize
  const paginatedIssues = filtered
    .sort((a, b) => new Date(b.archivedAtUtc || b.lastUpdatedAtUtc) - new Date(a.archivedAtUtc || a.lastUpdatedAtUtc))
    .slice(startIndex, startIndex + pageSize)

  const allArchived = issueData.filter(i => i.isArchived)
  const issueCodeOptions = [...new Set(allArchived.map(i => i.issueCode))].sort()

  res.render('archive', {
    user,
    issues: paginatedIssues,
    totalCount,
    page,
    totalPages,
    pageSize,
    startIndex,
    search,
    filterIssueCode,
    filterResolution,
    issueCodeOptions,
    formatDate,
    formatDateTime
  })
})

// Unarchive (mark as unresolved) — returns to workspace as To do
router.post('/archive/unarchive', (req, res) => {
  const selectedIds = req.body.selectedIssues
  const user = currentUser(req)
  if (selectedIds) {
    const ids = Array.isArray(selectedIds) ? selectedIds : [selectedIds]
    ids.forEach(id => {
      const issue = issueData.find(i => i.id === id)
      if (issue && issue.isArchived) {
        issue.isArchived = false
        issue.archivedAtUtc = null
        issue.resolutionStatus = 'Todo'
        issue.isIgnored = false
        issue.resolvedAtUtc = null
        issue.lastUpdatedAtUtc = new Date().toISOString()
        addHistory(issue, 'Unarchived', 'Marked as unresolved and returned to workspace as To do', user.name)
      }
    })
  }
  res.redirect('/archive')
})

// ══════════════════════════════════════════════════════════════
// Issue detail
// ══════════════════════════════════════════════════════════════
router.get('/issues/:issueId', (req, res) => {
  const user = currentUser(req)
  const issue = issueData.find(i => i.id === req.params.issueId)
  const activeTab = req.query.tab || 'comments'

  if (!issue) {
    res.status(404).render('issue-not-found')
    return
  }

  res.render('issue-detail', {
    user,
    issue,
    activeTab,
    teamMembers,
    formatDate,
    formatDateTime
  })
})

// Assign issue
router.post('/issues/:issueId/assign', (req, res) => {
  const issue = issueData.find(i => i.id === req.params.issueId)
  if (issue) {
    const assigneeId = req.body.assignedTo
    const assignee = teamMembers.find(m => m.id === assigneeId)
    const user = currentUser(req)
    issue.assignedTo = assigneeId
    issue.assignedToName = assignee ? assignee.name : null
    issue.lastUpdatedAtUtc = new Date().toISOString()
    addHistory(issue, 'Assigned', `Assigned to ${assignee ? assignee.name : 'unknown'}`, user.name)
  }
  res.redirect(`/issues/${req.params.issueId}`)
})

// Unassign issue
router.post('/issues/:issueId/unassign', (req, res) => {
  const issue = issueData.find(i => i.id === req.params.issueId)
  if (issue) {
    const user = currentUser(req)
    const previousAssignee = issue.assignedToName || 'unknown'
    issue.assignedTo = null
    issue.assignedToName = null
    issue.lastUpdatedAtUtc = new Date().toISOString()
    addHistory(issue, 'Unassigned', `Unassigned from ${previousAssignee}`, user.name)
  }
  res.redirect(`/issues/${req.params.issueId}`)
})

// Update resolution status
router.post('/issues/:issueId/status', (req, res) => {
  const issue = issueData.find(i => i.id === req.params.issueId)
  if (issue) {
    const newStatus = req.body.status
    const user = currentUser(req)
    const statusLabels = { None: 'Backlog', Todo: 'To do', InProgress: 'In progress', Resolved: 'Resolved' }
    const oldLabel = statusLabels[issue.resolutionStatus] || issue.resolutionStatus
    const newLabel = statusLabels[newStatus] || newStatus
    issue.resolutionStatus = newStatus
    issue.lastUpdatedAtUtc = new Date().toISOString()
    if (newStatus === 'Resolved') {
      issue.resolvedAtUtc = new Date().toISOString()
    }
    addHistory(issue, 'Status changed', `Status changed from "${oldLabel}" to "${newLabel}"`, user.name)
  }
  res.redirect(`/issues/${req.params.issueId}`)
})

// Ignore issue (suppress)
router.post('/issues/:issueId/ignore', (req, res) => {
  const issue = issueData.find(i => i.id === req.params.issueId)
  if (issue) {
    const user = currentUser(req)
    issue.isIgnored = true
    issue.resolutionStatus = 'Resolved'
    issue.resolvedAtUtc = new Date().toISOString()
    issue.lastUpdatedAtUtc = new Date().toISOString()
    addHistory(issue, 'Ignored', `Marked as ignored. Reason: ${req.body.reason || 'No reason given'}`, user.name)
  }
  res.redirect(`/issues/${req.params.issueId}`)
})

// Move to workspace (single issue from backlog)
router.post('/issues/:issueId/commit', (req, res) => {
  const issue = issueData.find(i => i.id === req.params.issueId)
  if (issue && issue.resolutionStatus === 'None') {
    const user = currentUser(req)
    issue.resolutionStatus = 'Todo'
    issue.lastUpdatedAtUtc = new Date().toISOString()
    addHistory(issue, 'Moved to workspace', 'Status changed from Backlog to To do', user.name)
  }
  const returnTo = req.body.returnTo || `/issues/${req.params.issueId}`
  res.redirect(returnTo)
})

// Return to backlog (from workspace)
router.post('/issues/:issueId/return-to-backlog', (req, res) => {
  const issue = issueData.find(i => i.id === req.params.issueId)
  if (issue) {
    const user = currentUser(req)
    issue.resolutionStatus = 'None'
    issue.assignedTo = null
    issue.assignedToName = null
    issue.lastUpdatedAtUtc = new Date().toISOString()
    addHistory(issue, 'Returned to backlog', 'Removed from workspace and returned to backlog', user.name)
  }
  res.redirect(`/issues/${req.params.issueId}`)
})

// Archive single issue
router.post('/issues/:issueId/archive', (req, res) => {
  const issue = issueData.find(i => i.id === req.params.issueId)
  if (issue && issue.resolutionStatus === 'Resolved') {
    const user = currentUser(req)
    issue.isArchived = true
    issue.archivedAtUtc = new Date().toISOString()
    issue.lastUpdatedAtUtc = new Date().toISOString()
    addHistory(issue, 'Archived', 'Moved to archive', user.name)
  }
  res.redirect(`/issues/${req.params.issueId}`)
})

// Unarchive single issue
router.post('/issues/:issueId/unarchive', (req, res) => {
  const issue = issueData.find(i => i.id === req.params.issueId)
  if (issue && issue.isArchived) {
    const user = currentUser(req)
    issue.isArchived = false
    issue.archivedAtUtc = null
    issue.resolutionStatus = 'Todo'
    issue.isIgnored = false
    issue.resolvedAtUtc = null
    issue.lastUpdatedAtUtc = new Date().toISOString()
    addHistory(issue, 'Unarchived', 'Marked as unresolved and returned to workspace as To do', user.name)
  }
  res.redirect(`/issues/${req.params.issueId}`)
})

// Add comment
router.post('/issues/:issueId/comment', (req, res) => {
  const issue = issueData.find(i => i.id === req.params.issueId)
  if (issue && req.body.comment) {
    const user = currentUser(req)
    issue.comments.push({
      id: `CMT-${Date.now()}`,
      author: user.name,
      authorId: user.id,
      text: req.body.comment,
      createdAtUtc: new Date().toISOString()
    })
    issue.lastUpdatedAtUtc = new Date().toISOString()
    addHistory(issue, 'Comment added', `Comment added by ${user.name}`, user.name)
  }
  res.redirect(`/issues/${req.params.issueId}?tab=comments`)
})

// ══════════════════════════════════════════════════════════════
// Switch user (for prototype testing)
// ══════════════════════════════════════════════════════════════
router.post('/switch-user', (req, res) => {
  req.session.data['current-user'] = req.body['current-user']
  res.redirect(req.body.returnTo || '/backlog')
})
