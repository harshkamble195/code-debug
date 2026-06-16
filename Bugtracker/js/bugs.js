/**
 * bugs.js - Bug Board Management Controller
 * Handles filtering, sorting, CRUD operations, CSV exports, and sliding drawer detail views.
 */

document.addEventListener('DOMContentLoaded', () => {
    initBugBoard();
});

// Global state
let boardState = {
    bugs: [],
    filteredBugs: [],
    filters: {
        q: '',
        priority: '',
        status: '',
        assignee: '',
        module: ''
    },
    sort: {
        column: 'id',
        direction: 'desc' // default latest first
    },
    activeBugId: null,
    deleteTargetId: null
};

function initBugBoard() {
    // 1. Load initial data
    boardState.bugs = window.Storage.getBugs();
    
    // 2. Populate Dropdowns in filters and forms
    populateDropdowns();

    // 3. Add Event Listeners
    setupFilterListeners();
    setupTableSortListeners();
    setupModalListeners();
    setupDrawerListeners();
    
    // 4. Check URL query params for actions
    handleQueryParams();

    // 5. Render board
    applyFiltersAndRender();
}

// Populate filter dropdowns and form dropdowns dynamically
function populateDropdowns() {
    const users = window.Storage.getUsers();
    const modules = window.Storage.getModules();

    // Select lists
    const filterAssignee = document.getElementById('filter-assignee');
    const filterModule = document.getElementById('filter-module');
    const createAssignee = document.getElementById('create-assignee');
    const createModule = document.getElementById('create-module');
    const editAssignee = document.getElementById('edit-assignee');
    const editModule = document.getElementById('edit-module');
    const drawerAssignee = document.getElementById('drawer-assignee-select');

    // Populate Users
    users.forEach(u => {
        // Filter options
        const optFilter = new Option(u.name, u.name);
        filterAssignee.add(optFilter);

        // Form options
        const optCreate = new Option(`${u.name} (${u.role})`, u.name);
        createAssignee.add(optCreate);

        const optEdit = new Option(`${u.name} (${u.role})`, u.name);
        editAssignee.add(optEdit);

        const optDrawer = new Option(u.name, u.name);
        drawerAssignee.add(optDrawer);
    });

    // Populate Modules
    modules.forEach(m => {
        // Filter options
        const optFilter = new Option(m, m);
        filterModule.add(optFilter);

        // Form options
        const optCreate = new Option(m, m);
        createModule.add(optCreate);

        const optEdit = new Option(m, m);
        editModule.add(optEdit);
    });
}

// Setup listeners for filter controls
function setupFilterListeners() {
    const searchInput = document.getElementById('search-filter-input');
    const filterPriority = document.getElementById('filter-priority');
    const filterStatus = document.getElementById('filter-status');
    const filterAssignee = document.getElementById('filter-assignee');
    const filterModule = document.getElementById('filter-module');
    const clearBtn = document.getElementById('btn-clear-filters');
    const exportBtn = document.getElementById('btn-export-csv');

    // Real-time search with input event
    searchInput.addEventListener('input', () => {
        boardState.filters.q = searchInput.value.trim().toLowerCase();
        toggleClearButton();
        applyFiltersAndRender();
    });

    // Dropdowns
    const dropdowns = [
        { el: filterPriority, key: 'priority' },
        { el: filterStatus, key: 'status' },
        { el: filterAssignee, key: 'assignee' },
        { el: filterModule, key: 'module' }
    ];

    dropdowns.forEach(dd => {
        dd.el.addEventListener('change', () => {
            boardState.filters[dd.key] = dd.el.value;
            toggleClearButton();
            applyFiltersAndRender();
        });
    });

    // Clear filters
    clearBtn.addEventListener('click', () => {
        searchInput.value = '';
        filterPriority.value = '';
        filterStatus.value = '';
        filterAssignee.value = '';
        filterModule.value = '';

        boardState.filters = { q: '', priority: '', status: '', assignee: '', module: '' };
        clearBtn.style.display = 'none';
        applyFiltersAndRender();
    });

    // Export CSV
    exportBtn.addEventListener('click', () => {
        exportFilteredBugsToCSV();
    });
}

function toggleClearButton() {
    const clearBtn = document.getElementById('btn-clear-filters');
    const f = boardState.filters;
    const hasActiveFilters = f.q || f.priority || f.status || f.assignee || f.module;
    clearBtn.style.display = hasActiveFilters ? 'inline-block' : 'none';
}

// Setup sort listeners on headers
function setupTableSortListeners() {
    const headers = document.querySelectorAll('.bugs-table th[data-sort]');
    headers.forEach(h => {
        h.addEventListener('click', () => {
            const colName = h.getAttribute('data-sort');
            
            if (boardState.sort.column === colName) {
                // Toggle direction
                boardState.sort.direction = boardState.sort.direction === 'asc' ? 'desc' : 'asc';
            } else {
                boardState.sort.column = colName;
                boardState.sort.direction = 'asc';
            }

            // Update header icons
            headers.forEach(head => {
                const icon = head.querySelector('i');
                if (head.getAttribute('data-sort') === boardState.sort.column) {
                    icon.className = boardState.sort.direction === 'asc' ? 'fas fa-sort-up' : 'fas fa-sort-down';
                    icon.style.opacity = '1';
                } else {
                    icon.className = 'fas fa-sort';
                    icon.style.opacity = '0.5';
                }
            });

            applyFiltersAndRender();
        });
    });
}

// Modal handling logic
function setupModalListeners() {
    const createBtn = document.getElementById('btn-create-bug');
    const createModal = document.getElementById('create-bug-modal');
    const editModal = document.getElementById('edit-bug-modal');
    const confirmDeleteModal = document.getElementById('delete-confirm-modal');
    const confirmDeleteBtn = document.getElementById('btn-confirm-delete');

    // Open create modal
    createBtn.addEventListener('click', () => {
        window.openCreateBugModal();
    });

    // Handle Create form submission
    const createForm = document.getElementById('create-bug-form');
    createForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const settings = window.Storage.getSettings();
        const bugData = {
            title: document.getElementById('create-title').value.trim(),
            description: document.getElementById('create-desc').value.trim(),
            module: document.getElementById('create-module').value,
            priority: document.getElementById('create-priority').value,
            assignedTo: document.getElementById('create-assignee').value,
            createdBy: settings.currentUser,
            dateReported: document.getElementById('create-date').value || undefined
        };

        const newBug = window.Storage.addBug(bugData);
        
        // Refresh board
        boardState.bugs = window.Storage.getBugs();
        applyFiltersAndRender();

        // Close and reset
        createModal.classList.remove('active');
        createForm.reset();

        window.showToast('Bug Created', `${newBug.id} has been reported successfully.`, 'success');
    });

    // Handle Edit form submission
    const editForm = document.getElementById('edit-bug-form');
    editForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const settings = window.Storage.getSettings();
        const id = document.getElementById('edit-bug-id').value;
        const updatedFields = {
            title: document.getElementById('edit-title').value.trim(),
            description: document.getElementById('edit-desc').value.trim(),
            module: document.getElementById('edit-module').value,
            priority: document.getElementById('edit-priority').value,
            assignedTo: document.getElementById('edit-assignee').value,
            status: document.getElementById('edit-status').value
        };

        window.Storage.updateBug(id, updatedFields, settings.currentUser);

        // Refresh board
        boardState.bugs = window.Storage.getBugs();
        applyFiltersAndRender();

        // If current edit targets active open drawer, reload drawer
        if (boardState.activeBugId === id) {
            openDetailDrawer(id);
        }

        editModal.classList.remove('active');
        window.showToast('Bug Updated', `${id} details modified successfully.`, 'success');
    });

    // Handle Delete confirmation button
    confirmDeleteBtn.addEventListener('click', () => {
        if (!boardState.deleteTargetId) return;

        const id = boardState.deleteTargetId;
        const settings = window.Storage.getSettings();

        window.Storage.deleteBug(id, settings.currentUser);

        // Refresh board state
        boardState.bugs = window.Storage.getBugs();
        applyFiltersAndRender();

        // Close drawer if this bug was open
        if (boardState.activeBugId === id) {
            closeDrawer();
        }

        confirmDeleteModal.classList.remove('active');
        boardState.deleteTargetId = null;

        window.showToast('Bug Deleted', `${id} has been permanently removed.`, 'error');
    });
}

// Exported globally so app.js keyboard listener can access it
window.openCreateBugModal = function() {
    const createModal = document.getElementById('create-bug-modal');
    // Default Date Reported to today's date picker local value
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('create-date').value = today;
    
    // Default assignee to current logged in user if match role, else default option
    const settings = window.Storage.getSettings();
    const createAssignee = document.getElementById('create-assignee');
    
    // Attempt select index matching current user
    for (let i = 0; i < createAssignee.options.length; i++) {
        if (createAssignee.options[i].value === settings.currentUser) {
            createAssignee.selectedIndex = i;
            break;
        }
    }

    createModal.classList.add('active');
    document.getElementById('create-title').focus();
};

function openEditBugModal(bugId, e) {
    if (e) e.stopPropagation(); // Stop row clicking trigger drawer

    const bug = window.Storage.getBug(bugId);
    if (!bug) return;

    document.getElementById('edit-bug-id').value = bug.id;
    document.getElementById('edit-title').value = bug.title;
    document.getElementById('edit-desc').value = bug.description;
    
    const editModule = document.getElementById('edit-module');
    const editPriority = document.getElementById('edit-priority');
    const editAssignee = document.getElementById('edit-assignee');
    const editStatus = document.getElementById('edit-status');

    editModule.value = bug.module;
    editPriority.value = bug.priority;
    editAssignee.value = bug.assignedTo;
    editStatus.value = bug.status;

    document.getElementById('edit-bug-modal').classList.add('active');
}

function openConfirmDeleteModal(bugId, e) {
    if (e) e.stopPropagation(); // Stop row click trigger details drawer

    boardState.deleteTargetId = bugId;
    document.getElementById('delete-bug-id-txt').textContent = bugId;
    document.getElementById('delete-confirm-modal').classList.add('active');
}

// sliding drawer interactions
function setupDrawerListeners() {
    const drawer = document.getElementById('bug-details-drawer');
    const overlay = document.getElementById('drawer-overlay');
    const closeBtn = document.getElementById('drawer-close-btn');

    closeBtn.addEventListener('click', closeDrawer);
    overlay.addEventListener('click', closeDrawer);

    // Status change listener in drawer
    const statusSelect = document.getElementById('drawer-status-select');
    statusSelect.addEventListener('change', () => {
        if (!boardState.activeBugId) return;
        const newStatus = statusSelect.value;
        const settings = window.Storage.getSettings();

        window.Storage.updateBug(boardState.activeBugId, { status: newStatus }, settings.currentUser);
        boardState.bugs = window.Storage.getBugs();
        
        applyFiltersAndRender();
        openDetailDrawer(boardState.activeBugId); // Reload drawer contents (history/dates)
        
        window.showToast('Workflow Transitioned', `${boardState.activeBugId} is now ${newStatus}.`, 'success');
    });

    // Assignee change listener in drawer
    const assigneeSelect = document.getElementById('drawer-assignee-select');
    assigneeSelect.addEventListener('change', () => {
        if (!boardState.activeBugId) return;
        const newAssignee = assigneeSelect.value;
        const settings = window.Storage.getSettings();

        window.Storage.updateBug(boardState.activeBugId, { assignedTo: newAssignee }, settings.currentUser);
        boardState.bugs = window.Storage.getBugs();
        
        applyFiltersAndRender();
        openDetailDrawer(boardState.activeBugId); // Reload history
        
        window.showToast('Assignee Changed', `${boardState.activeBugId} reassigned to ${newAssignee}.`, 'info');
    });

    // Submit comment listener
    const commentBtn = document.getElementById('btn-submit-comment');
    const commentInput = document.getElementById('comment-text-input');

    commentBtn.addEventListener('click', () => {
        submitDrawerComment();
    });

    // Add keydown listener to text area (Shift+Enter submits comment)
    commentInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            submitDrawerComment();
        }
    });
}

function submitDrawerComment() {
    const input = document.getElementById('comment-text-input');
    const text = input.value.trim();
    if (!text || !boardState.activeBugId) return;

    const settings = window.Storage.getSettings();
    window.Storage.addComment(boardState.activeBugId, text, settings.currentUser);
    
    // Clear field
    input.value = '';
    
    // Reload state
    boardState.bugs = window.Storage.getBugs();
    openDetailDrawer(boardState.activeBugId); // Refresh lists

    window.showToast('Comment Logged', 'Your annotation was submitted.', 'success');
}

function closeDrawer() {
    const drawer = document.getElementById('bug-details-drawer');
    const overlay = document.getElementById('drawer-overlay');
    drawer.classList.remove('active');
    overlay.classList.remove('active');
    boardState.activeBugId = null;

    // Remove ID query param from URL without reloading
    const url = new URL(window.location);
    url.searchParams.delete('id');
    window.history.pushState({}, '', url);
}

function openDetailDrawer(bugId) {
    const bug = window.Storage.getBug(bugId);
    if (!bug) return;

    boardState.activeBugId = bugId;

    // Set URL query param id
    const url = new URL(window.location);
    url.searchParams.set('id', bugId);
    window.history.pushState({}, '', url);

    // Bind basic nodes
    document.getElementById('drawer-bug-id').textContent = bug.id;
    document.getElementById('drawer-bug-title').textContent = bug.title;
    document.getElementById('drawer-desc-val').textContent = bug.description;
    document.getElementById('drawer-module-val').textContent = bug.module;
    document.getElementById('drawer-creator-val').textContent = bug.createdBy;
    document.getElementById('drawer-date-val').textContent = bug.dateReported;

    // Priority badge
    const badgeContainer = document.getElementById('drawer-priority-badge');
    let priorityClass = 'badge-medium';
    if (bug.priority === 'Low') priorityClass = 'badge-low';
    if (bug.priority === 'High') priorityClass = 'badge-high';
    if (bug.priority === 'Critical') priorityClass = 'badge-critical';
    badgeContainer.innerHTML = `<span class="badge ${priorityClass}">${bug.priority}</span>`;

    // Dropdowns values
    document.getElementById('drawer-status-select').value = bug.status;
    document.getElementById('drawer-assignee-select').value = bug.assignedTo;

    // Populate comments
    const commentsList = document.getElementById('drawer-comments-container');
    commentsList.innerHTML = '';
    
    if (!bug.comments || bug.comments.length === 0) {
        commentsList.innerHTML = '<span style="font-size:0.85rem; color:var(--text-muted);">No annotations recorded on this bug.</span>';
    } else {
        bug.comments.forEach(c => {
            const dateStr = new Date(c.timestamp).toLocaleString();
            const commentItem = document.createElement('div');
            commentItem.className = 'comment-item';
            commentItem.innerHTML = `
                <div class="avatar" style="width:30px; height:30px; font-size:0.8rem; background-color:${getAvatarColor(c.avatar)}">${c.avatar}</div>
                <div style="flex-grow:1;">
                    <div class="comment-header">
                        <span class="comment-author">${c.author}</span>
                        <span class="comment-time">${dateStr}</span>
                    </div>
                    <p class="comment-text">${c.text.replace(/\n/g, '<br>')}</p>
                </div>
            `;
            commentsList.appendChild(commentItem);
        });
    }

    // Populate history
    const historyList = document.getElementById('drawer-history-container');
    historyList.innerHTML = '';

    if (!bug.history || bug.history.length === 0) {
        historyList.innerHTML = '<span style="font-size:0.8rem; color:var(--text-muted);">No action logs found.</span>';
    } else {
        // Reverse history to show latest on top
        const reversedHistory = [...bug.history].reverse();
        reversedHistory.forEach(h => {
            const dateFormatted = new Date(h.date).toLocaleString();
            const histItem = document.createElement('div');
            histItem.className = 'bug-history-item';
            histItem.innerHTML = `
                <span class="bug-history-action">${h.action}</span>
                <span class="bug-history-meta">by ${h.user} &bull; ${dateFormatted}</span>
            `;
            historyList.appendChild(histItem);
        });
    }

    // Slide in
    document.getElementById('bug-details-drawer').classList.add('active');
    document.getElementById('drawer-overlay').classList.add('active');
}

// Avatar color loader helpers
function getAvatarColor(initials) {
    const colors = {
        'AM': '#0052cc', 'JP': '#8b5cf6', 'SC': '#36b37e', 'DM': '#ff7a00', 'ER': '#ec4899'
    };
    return colors[initials] || '#6b7280';
}

// Process direct entry parameters
function handleQueryParams() {
    const params = new URLSearchParams(window.location.search);
    
    // 1. Direct Search Q
    const searchParam = params.get('q');
    if (searchParam) {
        document.getElementById('search-filter-input').value = searchParam;
        boardState.filters.q = searchParam.trim().toLowerCase();
        toggleClearButton();
    }

    // 2. Direct creation action
    const action = params.get('action');
    if (action === 'create') {
        window.openCreateBugModal();
    }

    // 3. Direct ID drawer view
    const id = params.get('id');
    if (id) {
        // Delay slightly to allow full render flow first
        setTimeout(() => {
            openDetailDrawer(id);
        }, 100);
    }
}

// Core filtering and sorting coordinator
function applyFiltersAndRender() {
    const f = boardState.filters;

    // 1. Filter bugs list
    boardState.filteredBugs = boardState.bugs.filter(bug => {
        // Search query match (Title, description, Bug ID)
        if (f.q) {
            const matchesId = bug.id.toLowerCase().includes(f.q);
            const matchesTitle = bug.title.toLowerCase().includes(f.q);
            const matchesDesc = bug.description.toLowerCase().includes(f.q);
            if (!matchesId && !matchesTitle && !matchesDesc) {
                return false;
            }
        }

        // Priority filter
        if (f.priority && bug.priority !== f.priority) return false;

        // Status filter
        if (f.status && bug.status !== f.status) return false;

        // Assignee filter
        if (f.assignee && bug.assignedTo !== f.assignee) return false;

        // Module filter
        if (f.module && bug.module !== f.module) return false;

        return true;
    });

    // 2. Sort bugs list
    const col = boardState.sort.column;
    const dir = boardState.sort.direction === 'asc' ? 1 : -1;

    boardState.filteredBugs.sort((a, b) => {
        let valA = a[col];
        let valB = b[col];

        // Parse numerical comparisons for IDs (BUG-1001 vs BUG-1002)
        if (col === 'id') {
            const numA = parseInt(a.id.split('-')[1]);
            const numB = parseInt(b.id.split('-')[1]);
            return (numA - numB) * dir;
        }

        // Handle string casing comparison
        if (typeof valA === 'string') {
            return valA.localeCompare(valB) * dir;
        }

        return 0; // fallback
    });

    // 3. Render table output
    renderTable();
}

function renderTable() {
    const tbody = document.getElementById('bugs-table-body');
    const emptyState = document.getElementById('empty-state-view');
    tbody.innerHTML = '';

    if (boardState.filteredBugs.length === 0) {
        emptyState.style.display = 'flex';
        return;
    }

    emptyState.style.display = 'none';

    boardState.filteredBugs.forEach(bug => {
        const row = document.createElement('tr');
        row.setAttribute('data-id', bug.id);
        row.addEventListener('click', () => {
            openDetailDrawer(bug.id);
        });

        // Priority class selector
        let pClass = 'badge-medium';
        if (bug.priority === 'Low') pClass = 'badge-low';
        else if (bug.priority === 'High') pClass = 'badge-high';
        else if (bug.priority === 'Critical') pClass = 'badge-critical';

        // Status class selector
        let sClass = 'badge-open';
        if (bug.status === 'In Progress') sClass = 'badge-inprogress';
        else if (bug.status === 'Testing') sClass = 'badge-testing';
        else if (bug.status === 'Resolved') sClass = 'badge-resolved';
        else if (bug.status === 'Closed') sClass = 'badge-closed';

        row.innerHTML = `
            <td><span class="bug-id">${bug.id}</span></td>
            <td><span class="bug-title" title="${bug.title}">${bug.title}</span></td>
            <td><span style="font-size:0.85rem; font-weight:500;">${bug.module}</span></td>
            <td><span class="badge ${pClass}">${bug.priority}</span></td>
            <td><span class="badge ${sClass}">${bug.status}</span></td>
            <td>
                <span style="display:flex; align-items:center; gap:8px; font-weight:500; font-size:0.85rem;">
                    <div class="avatar" style="width:24px; height:24px; font-size:0.7rem; background-color:${getAvatarColor(bug.assignedTo ? bug.assignedTo.split(' ').map(n=>n[0]).join('') : 'U')}">${bug.assignedTo ? bug.assignedTo.split(' ').map(n=>n[0]).join('') : 'U'}</div>
                    ${bug.assignedTo || 'Unassigned'}
                </span>
            </td>
            <td style="color:var(--text-secondary); font-size:0.85rem;">${bug.dateReported}</td>
            <td>
                <div style="display:flex; align-items:center; gap:8px;">
                    <button class="table-actions-btn" title="Edit bug details" onclick="openEditBugModal('${bug.id}', event)">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="table-actions-btn" title="Delete defect report" style="color:var(--color-critical);" onclick="openConfirmDeleteModal('${bug.id}', event)">
                        <i class="fas fa-trash-alt"></i>
                    </button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// --- CSV EXPORT IMPLEMENTATION ---
function exportFilteredBugsToCSV() {
    const list = boardState.filteredBugs;
    if (list.length === 0) {
        window.showToast('Export Cancelled', 'No bugs available to export in current filters view.', 'warning');
        return;
    }

    // CSV Headers
    let csvContent = "Bug ID,Title,Description,Module,Priority,Status,Assigned To,Created By,Date Reported\r\n";

    list.forEach(bug => {
        // Escape quotes by doubling them
        const title = `"${bug.title.replace(/"/g, '""')}"`;
        const desc = `"${bug.description.replace(/"/g, '""').replace(/\r?\n|\r/g, ' ')}"`;
        const module = `"${bug.module}"`;
        const priority = `"${bug.priority}"`;
        const status = `"${bug.status}"`;
        const assignee = `"${bug.assignedTo || 'Unassigned'}"`;
        const creator = `"${bug.createdBy}"`;
        const date = `"${bug.dateReported}"`;

        const row = [bug.id, title, desc, module, priority, status, assignee, creator, date].join(",");
        csvContent += row + "\r\n";
    });

    // Generate blob download link
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    
    // Formatting filename with date timestamp
    const stamp = new Date().toISOString().slice(0, 10);
    link.setAttribute("href", url);
    link.setAttribute("download", `defect_log_report_${stamp}.csv`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    window.showToast(
        'CSV Export Complete', 
        `Successfully downloaded report for ${list.length} active defects.`, 
        'success'
    );
}
