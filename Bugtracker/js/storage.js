/**
 * storage.js - Local Storage Management & Seed Data
 * Handles CRUD operations for bugs, activity logs, and settings.
 */

const STORAGE_KEYS = {
    BUGS: 'bugtracker_bugs',
    LOGS: 'bugtracker_logs',
    SETTINGS: 'bugtracker_settings'
};

// Default developers and QA staff roles
const USERS = [
    { name: 'Alex Mercer', role: 'QA Engineer', avatar: 'AM' },
    { name: 'Jessica Pearson', role: 'QA Lead', avatar: 'JP' },
    { name: 'Sarah Connor', role: 'Senior Developer', avatar: 'SC' },
    { name: 'David Miller', role: 'Developer', avatar: 'DM' },
    { name: 'Elena Rostova', role: 'UI/UX Developer', avatar: 'ER' }
];

const MODULES = [
    'Authentication',
    'Billing',
    'Dashboard',
    'Analytics',
    'API',
    'UI/UX',
    'Notifications'
];

// High-fidelity initial mock data
const SEED_BUGS = [
    {
        id: 'BUG-1001',
        title: 'Memory leak on dashboard chart rendering',
        description: 'Opening the analytics dashboard and switching tabs repeatedly triggers a heap size warning. Chrome tab crashes after about 5 minutes of intensive usage. Memory heap snapshot shows ChartJS instances are not being properly destroyed when switching tabs.',
        module: 'Analytics',
        priority: 'Critical',
        status: 'Closed',
        assignedTo: 'Sarah Connor',
        createdBy: 'Alex Mercer',
        dateReported: '2026-06-01',
        comments: [
            {
                id: 'c1',
                author: 'Sarah Connor',
                avatar: 'SC',
                text: 'Investigated the canvas elements. We need to call `.destroy()` on the existing chart instance before drawing a new one.',
                timestamp: '2026-06-02T10:15:00.000Z'
            },
            {
                id: 'c2',
                author: 'Alex Mercer',
                avatar: 'AM',
                text: 'Confirmed, calling chart.destroy() fixed the memory leak. Closing the ticket.',
                timestamp: '2026-06-03T09:40:00.000Z'
            }
        ],
        history: [
            { date: '2026-06-01T08:30:00.000Z', user: 'Alex Mercer', action: 'Created Bug' },
            { date: '2026-06-01T08:32:00.000Z', user: 'Alex Mercer', action: 'Assigned to Sarah Connor' },
            { date: '2026-06-02T09:00:00.000Z', user: 'Sarah Connor', action: 'Changed Status: Open ➔ In Progress' },
            { date: '2026-06-03T09:12:00.000Z', user: 'Sarah Connor', action: 'Changed Status: In Progress ➔ Resolved' },
            { date: '2026-06-03T09:40:00.000Z', user: 'Alex Mercer', action: 'Changed Status: Resolved ➔ Closed' }
        ]
    },
    {
        id: 'BUG-1002',
        title: 'Incorrect billing calculation for currency conversion',
        description: 'When checking out using EUR or GBP on the subscription page, the exchange rate applied is stale by several months. It seems to be hardcoded in the frontend rather than fetching from our exchange rate API endpoint.',
        module: 'Billing',
        priority: 'High',
        status: 'In Progress',
        assignedTo: 'David Miller',
        createdBy: 'Jessica Pearson',
        dateReported: '2026-06-03',
        comments: [
            {
                id: 'c3',
                author: 'David Miller',
                avatar: 'DM',
                text: 'It looks like the API key for the exchange service expired, and the code fell back to the local hardcoded fallback array.',
                timestamp: '2026-06-04T14:22:00.000Z'
            }
        ],
        history: [
            { date: '2026-06-03T11:10:00.000Z', user: 'Jessica Pearson', action: 'Created Bug' },
            { date: '2026-06-03T11:15:00.000Z', user: 'Jessica Pearson', action: 'Assigned to David Miller' },
            { date: '2026-06-04T12:00:00.000Z', user: 'David Miller', action: 'Changed Status: Open ➔ In Progress' }
        ]
    },
    {
        id: 'BUG-1003',
        title: 'CSS overflow on mobile navigation sidebar',
        description: 'On iPhone SE and similar devices, the bottom items of the sidebar (like settings and user profile) are cut off and cannot be scrolled into view. We need to add overflow-y: auto to the sidebar menu container.',
        module: 'UI/UX',
        priority: 'Medium',
        status: 'Testing',
        assignedTo: 'Elena Rostova',
        createdBy: 'Jessica Pearson',
        dateReported: '2026-06-04',
        comments: [],
        history: [
            { date: '2026-06-04T15:45:00.000Z', user: 'Jessica Pearson', action: 'Created Bug' },
            { date: '2026-06-04T15:50:00.000Z', user: 'Jessica Pearson', action: 'Assigned to Elena Rostova' },
            { date: '2026-06-05T10:00:00.000Z', user: 'Elena Rostova', action: 'Changed Status: Open ➔ In Progress' },
            { date: '2026-06-05T16:30:00.000Z', user: 'Elena Rostova', action: 'Changed Status: In Progress ➔ Testing' }
        ]
    },
    {
        id: 'BUG-1004',
        title: 'API token expiry not triggering session logout',
        description: 'When the JWT token expires, background AJAX requests fail with 401 Unauthorized but the UI does not redirect the user to the login screen. Instead, the user stays logged in but receives broken dashboard states.',
        module: 'API',
        priority: 'High',
        status: 'Open',
        assignedTo: 'Sarah Connor',
        createdBy: 'Alex Mercer',
        dateReported: '2026-06-05',
        comments: [],
        history: [
            { date: '2026-06-05T09:15:00.000Z', user: 'Alex Mercer', action: 'Created Bug' },
            { date: '2026-06-05T09:18:00.000Z', user: 'Alex Mercer', action: 'Assigned to Sarah Connor' }
        ]
    },
    {
        id: 'BUG-1005',
        title: 'Broken image placeholders in email notifications',
        description: 'Welcome emails sent to new signups are displaying broken image indicators for the social media icons at the bottom. This is because the URLs point to localhost instead of the production CDN.',
        module: 'Notifications',
        priority: 'Low',
        status: 'Resolved',
        assignedTo: 'Elena Rostova',
        createdBy: 'David Miller',
        dateReported: '2026-06-02',
        comments: [],
        history: [
            { date: '2026-06-02T16:00:00.000Z', user: 'David Miller', action: 'Created Bug' },
            { date: '2026-06-02T16:05:00.000Z', user: 'David Miller', action: 'Assigned to Elena Rostova' },
            { date: '2026-06-03T10:20:00.000Z', user: 'Elena Rostova', action: 'Changed Status: Open ➔ In Progress' },
            { date: '2026-06-04T11:00:00.000Z', user: 'Elena Rostova', action: 'Changed Status: In Progress ➔ Testing' },
            { date: '2026-06-04T15:30:00.000Z', user: 'Elena Rostova', action: 'Changed Status: Testing ➔ Resolved' }
        ]
    }
];

const SEED_LOGS = [
    { id: 'log-1', timestamp: '2026-06-01T08:30:00.000Z', type: 'create', bugId: 'BUG-1001', bugTitle: 'Memory leak on dashboard chart rendering', user: 'Alex Mercer', details: 'Reported a new critical defect under Analytics.' },
    { id: 'log-2', timestamp: '2026-06-02T09:00:00.000Z', type: 'status_change', bugId: 'BUG-1001', bugTitle: 'Memory leak on dashboard chart rendering', user: 'Sarah Connor', details: 'Moved status from Open to In Progress.' },
    { id: 'log-3', timestamp: '2026-06-02T10:15:00.000Z', type: 'comment', bugId: 'BUG-1001', bugTitle: 'Memory leak on dashboard chart rendering', user: 'Sarah Connor', details: 'Added a comment regarding ChartJS instances.' },
    { id: 'log-4', timestamp: '2026-06-03T09:12:00.000Z', type: 'status_change', bugId: 'BUG-1001', bugTitle: 'Memory leak on dashboard chart rendering', user: 'Sarah Connor', details: 'Moved status to Resolved.' },
    { id: 'log-5', timestamp: '2026-06-03T09:40:00.000Z', type: 'status_change', bugId: 'BUG-1001', bugTitle: 'Memory leak on dashboard chart rendering', user: 'Alex Mercer', details: 'Closed the issue.' },
    { id: 'log-6', timestamp: '2026-06-03T11:10:00.000Z', type: 'create', bugId: 'BUG-1002', bugTitle: 'Incorrect billing calculation for currency conversion', user: 'Jessica Pearson', details: 'Reported a new high priority defect.' },
    { id: 'log-7', timestamp: '2026-06-04T12:00:00.000Z', type: 'status_change', bugId: 'BUG-1002', bugTitle: 'Incorrect billing calculation for currency conversion', user: 'David Miller', details: 'Moved status from Open to In Progress.' },
    { id: 'log-8', timestamp: '2026-06-04T15:45:00.000Z', type: 'create', bugId: 'BUG-1003', bugTitle: 'CSS overflow on mobile navigation sidebar', user: 'Jessica Pearson', details: 'Reported a new medium priority UI layout issue.' },
    { id: 'log-9', timestamp: '2026-06-05T09:15:00.000Z', type: 'create', bugId: 'BUG-1004', bugTitle: 'API token expiry not triggering session logout', user: 'Alex Mercer', details: 'Created high-priority bug report.' }
];

const DEFAULT_SETTINGS = {
    theme: 'dark',
    currentUser: 'Jessica Pearson'
};

// Storage manager implementation
class StorageManager {
    constructor() {
        this.init();
    }

    init() {
        // Initialize bugs
        if (!localStorage.getItem(STORAGE_KEYS.BUGS)) {
            localStorage.setItem(STORAGE_KEYS.BUGS, JSON.stringify(SEED_BUGS));
        }
        // Initialize logs
        if (!localStorage.getItem(STORAGE_KEYS.LOGS)) {
            localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(SEED_LOGS));
        }
        // Initialize settings
        if (!localStorage.getItem(STORAGE_KEYS.SETTINGS)) {
            localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(DEFAULT_SETTINGS));
        }
    }

    // --- BUGS API ---
    getBugs() {
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.BUGS)) || [];
    }

    saveBugs(bugs) {
        localStorage.setItem(STORAGE_KEYS.BUGS, JSON.stringify(bugs));
    }

    getBug(id) {
        const bugs = this.getBugs();
        return bugs.find(b => b.id === id);
    }

    addBug(bugData) {
        const bugs = this.getBugs();
        
        // Generate Bug ID
        let nextNumber = 1001;
        if (bugs.length > 0) {
            // Find highest bug ID number
            const ids = bugs.map(b => {
                const match = b.id.match(/BUG-(\d+)/);
                return match ? parseInt(match[1], 10) : 1000;
            });
            nextNumber = Math.max(...ids) + 1;
        }
        const bugId = `BUG-${nextNumber}`;

        const newBug = {
            id: bugId,
            title: bugData.title,
            description: bugData.description,
            module: bugData.module,
            priority: bugData.priority,
            status: bugData.status || 'Open',
            assignedTo: bugData.assignedTo,
            createdBy: bugData.createdBy,
            dateReported: bugData.dateReported || new Date().toISOString().split('T')[0],
            comments: [],
            history: [
                {
                    date: new Date().toISOString(),
                    user: bugData.createdBy,
                    action: 'Created Bug'
                }
            ]
        };

        if (bugData.assignedTo) {
            newBug.history.push({
                date: new Date().toISOString(),
                user: bugData.createdBy,
                action: `Assigned to ${bugData.assignedTo}`
            });
        }

        bugs.push(newBug);
        this.saveBugs(bugs);

        // Log this action
        this.addLog('create', bugId, newBug.title, newBug.createdBy, `Reported a new ${newBug.priority.toLowerCase()} defect under ${newBug.module}.`);

        return newBug;
    }

    updateBug(id, updatedFields, executingUser) {
        const bugs = this.getBugs();
        const index = bugs.findIndex(b => b.id === id);
        
        if (index === -1) return null;

        const oldBug = bugs[index];
        const newBug = { ...oldBug, ...updatedFields };
        
        // Detect transitions and history updates
        const historyEntries = [];
        const timestamp = new Date().toISOString();

        if (updatedFields.status && updatedFields.status !== oldBug.status) {
            historyEntries.push({
                date: timestamp,
                user: executingUser,
                action: `Changed Status: ${oldBug.status} ➔ ${updatedFields.status}`
            });
            
            // Log activity log entry
            this.addLog(
                'status_change', 
                id, 
                newBug.title, 
                executingUser, 
                `Moved status from ${oldBug.status} to ${updatedFields.status}.`
            );
        }

        if (updatedFields.assignedTo && updatedFields.assignedTo !== oldBug.assignedTo) {
            historyEntries.push({
                date: timestamp,
                user: executingUser,
                action: `Reassigned from ${oldBug.assignedTo || 'Unassigned'} to ${updatedFields.assignedTo}`
            });

            this.addLog(
                'update',
                id,
                newBug.title,
                executingUser,
                `Reassigned bug to ${updatedFields.assignedTo}.`
            );
        }

        // Check if metadata fields like title, description or priority changed
        let textChanges = [];
        if (updatedFields.title && updatedFields.title !== oldBug.title) textChanges.push('Title');
        if (updatedFields.description && updatedFields.description !== oldBug.description) textChanges.push('Description');
        if (updatedFields.priority && updatedFields.priority !== oldBug.priority) textChanges.push(`Priority (${oldBug.priority} ➔ ${updatedFields.priority})`);
        if (updatedFields.module && updatedFields.module !== oldBug.module) textChanges.push(`Module (${oldBug.module} ➔ ${updatedFields.module})`);

        if (textChanges.length > 0) {
            historyEntries.push({
                date: timestamp,
                user: executingUser,
                action: `Updated fields: ${textChanges.join(', ')}`
            });
            this.addLog(
                'update',
                id,
                newBug.title,
                executingUser,
                `Updated details: ${textChanges.join(', ')}.`
            );
        }

        // Apply history entries
        newBug.history = [...(oldBug.history || []), ...historyEntries];

        bugs[index] = newBug;
        this.saveBugs(bugs);

        return newBug;
    }

    deleteBug(id, executingUser) {
        const bugs = this.getBugs();
        const index = bugs.findIndex(b => b.id === id);
        
        if (index === -1) return false;

        const bugTitle = bugs[index].title;
        bugs.splice(index, 1);
        this.saveBugs(bugs);

        this.addLog(
            'delete',
            id,
            bugTitle,
            executingUser,
            `Deleted bug from the system.`
        );

        return true;
    }

    addComment(bugId, text, author) {
        const bugs = this.getBugs();
        const index = bugs.findIndex(b => b.id === bugId);
        if (index === -1) return null;

        const userObj = USERS.find(u => u.name === author) || { avatar: 'U' };
        const newComment = {
            id: 'c_' + Date.now(),
            author: author,
            avatar: userObj.avatar,
            text: text,
            timestamp: new Date().toISOString()
        };

        bugs[index].comments = bugs[index].comments || [];
        bugs[index].comments.push(newComment);
        
        bugs[index].history = bugs[index].history || [];
        bugs[index].history.push({
            date: new Date().toISOString(),
            user: author,
            action: `Added comment`
        });

        this.saveBugs(bugs);

        this.addLog(
            'comment',
            bugId,
            bugs[index].title,
            author,
            `Added a comment to the bug.`
        );

        return newComment;
    }

    // --- ACTIVITY LOGS API ---
    getLogs() {
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.LOGS)) || [];
    }

    addLog(type, bugId, bugTitle, user, details) {
        const logs = this.getLogs();
        const newLog = {
            id: 'log-' + Date.now() + Math.floor(Math.random() * 1000),
            timestamp: new Date().toISOString(),
            type, // 'create', 'update', 'status_change', 'delete', 'comment'
            bugId,
            bugTitle,
            user,
            details
        };
        logs.unshift(newLog); // Put latest logs first
        
        // Keep logs capped at 100 elements to prevent storage overflow
        if (logs.length > 100) {
            logs.pop();
        }

        localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(logs));
        return newLog;
    }

    // --- SETTINGS API ---
    getSettings() {
        return JSON.parse(localStorage.getItem(STORAGE_KEYS.SETTINGS)) || DEFAULT_SETTINGS;
    }

    saveSettings(settings) {
        localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    }

    // Utility list constants
    getUsers() {
        return USERS;
    }

    getModules() {
        return MODULES;
    }
}

// Global instantiation
window.Storage = new StorageManager();
