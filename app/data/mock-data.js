// Mock data for the cleanse issue management prototype

const teamMembers = [
  { id: 'sarah.jones', name: 'Sarah Jones', role: 'Senior Data Analyst' },
  { id: 'james.wilson', name: 'James Wilson', role: 'Data Analyst' },
  { id: 'emma.brown', name: 'Emma Brown', role: 'Data Analyst' },
  { id: 'michael.taylor', name: 'Michael Taylor', role: 'Data Quality Lead' },
  { id: 'lisa.davies', name: 'Lisa Davies', role: 'Data Analyst' },
  { id: 'david.evans', name: 'David Evans', role: 'Senior Data Analyst' },
  { id: 'rachel.thomas', name: 'Rachel Thomas', role: 'Data Analyst' },
  { id: 'chris.martin', name: 'Chris Martin', role: 'Data Analyst' },
  { id: 'helen.white', name: 'Helen White', role: 'Data Quality Lead' },
  { id: 'peter.harris', name: 'Peter Harris', role: 'Data Analyst' },
  { id: 'karen.clark', name: 'Karen Clark', role: 'Senior Data Analyst' },
  { id: 'mark.lewis', name: 'Mark Lewis', role: 'Data Analyst' },
  { id: 'susan.walker', name: 'Susan Walker', role: 'Data Analyst' },
  { id: 'robert.hall', name: 'Robert Hall', role: 'Data Analyst' },
  { id: 'julie.allen', name: 'Julie Allen', role: 'Data Analyst' },
  { id: 'andrew.young', name: 'Andrew Young', role: 'Senior Data Analyst' },
  { id: 'fiona.king', name: 'Fiona King', role: 'Data Analyst' },
  { id: 'steven.wright', name: 'Steven Wright', role: 'Data Analyst' },
  { id: 'claire.green', name: 'Claire Green', role: 'Data Analyst' },
  { id: 'paul.baker', name: 'Paul Baker', role: 'Data Quality Lead' }
]

const issueRules = [
  { issueCode: 'KEEPER_CPH_MISMATCH', ruleCode: 'R-KPR-001', errorCode: 'E001', description: 'Keeper CPH does not match the registered holding in CTS' },
  { issueCode: 'KEEPER_NAME_DISCREPANCY', ruleCode: 'R-KPR-002', errorCode: 'E002', description: 'Keeper name differs between CTS and SAM records' },
  { issueCode: 'MISSING_KEEPER_RECORD', ruleCode: 'R-KPR-003', errorCode: 'E003', description: 'No keeper record found for active holding' },
  { issueCode: 'DUPLICATE_KEEPER_ENTRY', ruleCode: 'R-KPR-004', errorCode: 'E004', description: 'Multiple active keeper records found for the same holding' },
  { issueCode: 'EXPIRED_KEEPER_REG', ruleCode: 'R-KPR-005', errorCode: 'E005', description: 'Keeper registration has expired but holding is still active' },
  { issueCode: 'CPH_FORMAT_INVALID', ruleCode: 'R-CPH-001', errorCode: 'E010', description: 'CPH value does not conform to expected CC/PPP/HHHH format' },
  { issueCode: 'CPH_NOT_IN_SAM', ruleCode: 'R-CPH-002', errorCode: 'E011', description: 'CPH exists in CTS but has no matching SAM record' },
  { issueCode: 'HOLDING_LOCATION_MISMATCH', ruleCode: 'R-HOL-001', errorCode: 'E020', description: 'Holding location name differs between CTS and SAM' },
  { issueCode: 'INACTIVE_HOLDING_WITH_KEEPER', ruleCode: 'R-HOL-002', errorCode: 'E021', description: 'Inactive holding still has an active keeper assigned' },
  { issueCode: 'HERD_PARTY_MISMATCH', ruleCode: 'R-HRD-001', errorCode: 'E030', description: 'Herd party details do not match the registered holder' },
  { issueCode: 'MISSING_HERD_RECORD', ruleCode: 'R-HRD-002', errorCode: 'E031', description: 'No herd record found for SAM holding with active parties' },
  { issueCode: 'HOLDER_ADDRESS_INCOMPLETE', ruleCode: 'R-HOL-003', errorCode: 'E022', description: 'Holder address has missing or incomplete fields' }
]

const counties = ['Devon', 'Somerset', 'Cornwall', 'Dorset', 'Wiltshire', 'Gloucestershire', 'Herefordshire', 'Shropshire', 'Worcestershire', 'Warwickshire', 'Staffordshire', 'Cheshire', 'Lancashire', 'Cumbria', 'Northumberland', 'Durham', 'North Yorkshire', 'West Yorkshire', 'Lincolnshire', 'Norfolk']
const locationNames = ['Green Farm', 'Hill Top Farm', 'Valley View', 'Oak Tree Farm', 'Riverside Holdings', 'Manor Farm', 'Church Farm', 'Brook Farm', 'Meadow Farm', 'Lodge Farm', 'Park Farm', 'Grange Farm', 'Home Farm', 'Wood Farm', 'Field View', 'Spring Farm', 'Ash Farm', 'Elm Farm', 'Willow Farm', 'Beech Farm']

function pad(n, width) {
  return String(n).padStart(width, '0')
}

function randomCph() {
  const c = pad(Math.floor(Math.random() * 99) + 1, 2)
  const p = pad(Math.floor(Math.random() * 999) + 1, 3)
  const h = pad(Math.floor(Math.random() * 9999) + 1, 4)
  return `${c}/${p}/${h}`
}

function randomLid(cph) {
  const prefixes = ['WA', 'EN', 'SC']
  return `${prefixes[Math.floor(Math.random() * prefixes.length)]}-${cph}`
}

function randomDate(startDays, endDays) {
  const now = new Date('2026-04-08T12:00:00Z')
  const offset = Math.floor(Math.random() * (endDays - startDays)) + startDays
  const d = new Date(now)
  d.setDate(d.getDate() - offset)
  d.setHours(Math.floor(Math.random() * 14) + 7, Math.floor(Math.random() * 60), Math.floor(Math.random() * 60))
  return d.toISOString()
}

function generateIssues(count) {
  const issues = []
  // Distribution: 55% backlog, 15% todo, 10% in-progress, 10% resolved (in workspace), 10% archived
  const statuses = ['None', 'None', 'None', 'None', 'None', 'None', 'Todo', 'Todo', 'InProgress', 'InProgress', 'Resolved', 'Archived']
  
  for (let i = 1; i <= count; i++) {
    const rule = issueRules[Math.floor(Math.random() * issueRules.length)]
    const cph = randomCph()
    let status = statuses[Math.floor(Math.random() * statuses.length)]
    const isArchived = status === 'Archived'
    if (isArchived) status = 'Resolved'
    const isResolved = status === 'Resolved'
    const isInWorkspace = status !== 'None'
    const isAssigned = isInWorkspace && Math.random() > 0.2
    const assignee = isAssigned ? teamMembers[Math.floor(Math.random() * teamMembers.length)] : null
    const createdAt = randomDate(1, 90)
    const updatedAt = status === 'None' ? createdAt : randomDate(0, 30)
    const isIgnored = isResolved && Math.random() > 0.7
    const resolvedAt = isResolved ? randomDate(0, 14) : null
    const archivedAt = isArchived ? randomDate(0, 7) : null

    issues.push({
      id: `ISS-${pad(i, 5)}`,
      issueCode: rule.issueCode,
      ruleCode: rule.ruleCode,
      errorCode: rule.errorCode,
      cph: cph,
      ctsLidFullIdentifier: Math.random() > 0.3 ? randomLid(cph) : null,
      description: rule.description,
      locationName: locationNames[Math.floor(Math.random() * locationNames.length)],
      county: counties[Math.floor(Math.random() * counties.length)],
      isActive: !isResolved || Math.random() > 0.5,
      isIgnored: isIgnored,
      isArchived: isArchived,
      resolutionStatus: status,
      assignedTo: assignee ? assignee.id : null,
      assignedToName: assignee ? assignee.name : null,
      operationId: `op-2026-0${Math.floor(Math.random() * 4) + 1}-${pad(Math.floor(Math.random() * 28) + 1, 2)}`,
      createdAtUtc: createdAt,
      lastUpdatedAtUtc: updatedAt,
      resolvedAtUtc: resolvedAt,
      archivedAtUtc: archivedAt,
      comments: generateComments(status, assignee, isArchived),
      history: generateHistory(status, assignee, isArchived, createdAt)
    })
  }

  return issues
}

function generateComments(status, assignee, isArchived) {
  const comments = []
  if (status === 'None') return comments

  const commentTexts = {
    Todo: [
      'Pulled into workspace for review. Needs investigation.',
      'Flagged for this sprint. Will look at the SAM record first.',
      'Added to workspace — appears to be a data migration artefact.',
      'Committed for review. May be related to the batch from 15 March.'
    ],
    InProgress: [
      'Investigating — the CTS record shows an old address. Checking with the regional office.',
      'Currently cross-referencing with the SAM holding data. Looks like a genuine mismatch.',
      'Contacted the keeper by letter. Waiting for response before we can resolve.',
      'Working on this. The holding was transferred in Feb — might explain the discrepancy.'
    ],
    Resolved: [
      'Confirmed as a data entry error. CTS record has been corrected.',
      'Keeper confirmed details are correct. SAM record updated to match.',
      'False positive — the format difference was due to a legacy import. Marked as ignored.',
      'Resolved by updating the CPH reference in the SAM system.'
    ]
  }

  if (commentTexts[status]) {
    const text = commentTexts[status][Math.floor(Math.random() * commentTexts[status].length)]
    const commenter = assignee || teamMembers[Math.floor(Math.random() * teamMembers.length)]
    comments.push({
      id: `CMT-${Math.floor(Math.random() * 99999)}`,
      author: commenter.name,
      authorId: commenter.id,
      text: text,
      createdAtUtc: randomDate(0, 14)
    })
  }

  if ((status === 'InProgress' || status === 'Resolved') && Math.random() > 0.5) {
    const commenter2 = teamMembers[Math.floor(Math.random() * teamMembers.length)]
    comments.push({
      id: `CMT-${Math.floor(Math.random() * 99999)}`,
      author: commenter2.name,
      authorId: commenter2.id,
      text: 'Thanks for picking this up. Let me know if you need access to the regional records.',
      createdAtUtc: randomDate(0, 7)
    })
  }

  return comments.sort((a, b) => new Date(a.createdAtUtc) - new Date(b.createdAtUtc))
}

function generateHistory(status, assignee, isArchived, createdAt) {
  const history = []

  // Issue detected by cleanse analysis
  history.push({
    action: 'Issue detected',
    detail: 'Detected by cleanse analysis run',
    performedBy: 'System',
    timestamp: createdAt
  })

  if (status === 'None') return history

  // Moved to workspace
  const movedDate = randomDate(1, 30)
  const mover = teamMembers[Math.floor(Math.random() * teamMembers.length)]
  history.push({
    action: 'Moved to workspace',
    detail: 'Status changed from Backlog to To do',
    performedBy: mover.name,
    timestamp: movedDate
  })

  if (assignee) {
    history.push({
      action: 'Assigned',
      detail: `Assigned to ${assignee.name}`,
      performedBy: mover.name,
      timestamp: randomDate(1, 25)
    })
  }

  if (status === 'InProgress' || status === 'Resolved') {
    history.push({
      action: 'Status changed',
      detail: 'Status changed from To do to In progress',
      performedBy: assignee ? assignee.name : mover.name,
      timestamp: randomDate(1, 20)
    })
  }

  if (status === 'Resolved') {
    history.push({
      action: 'Resolved',
      detail: 'Status changed from In progress to Resolved',
      performedBy: assignee ? assignee.name : mover.name,
      timestamp: randomDate(0, 14)
    })
  }

  if (isArchived) {
    history.push({
      action: 'Archived',
      detail: 'Moved to archive',
      performedBy: assignee ? assignee.name : mover.name,
      timestamp: randomDate(0, 7)
    })
  }

  return history.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp))
}

// Generate 200 issues for the prototype (representing the 330k in prod)
const issues = generateIssues(200)

module.exports = {
  teamMembers,
  issueRules,
  issues
}
