
let problems = [];


const form = document.getElementById('problem-form');
const tableBody = document.getElementById('problem-table-body');
const solvedCountEl = document.getElementById('solved-count');
const searchInput = document.getElementById('search-input');
const filterSelect = document.getElementById('filter-difficulty');


document.addEventListener('DOMContentLoaded', () => {
    fetchProblems();
});


form.addEventListener('submit', addProblem);
searchInput.addEventListener('input', renderTable);
filterSelect.addEventListener('change', renderTable);


async function fetchProblems() {
    try {
        const response = await fetch('/api/problems');
        problems = await response.json();
        renderTable();
    } catch (error) {
        console.error('Error fetching problems:', error);
    }
}


async function addProblem(e) {
    e.preventDefault(); 
    const name = document.getElementById('problem-name').value;
    const difficulty = document.getElementById('difficulty').value;
    const link = document.getElementById('problem-link').value;
    const status = document.getElementById('status').value;

    try {
        const response = await fetch('/api/add', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name, difficulty, link, status })
        });

        if (response.ok) {
            form.reset();
            fetchProblems(); 
        } else {
            alert('Error adding problem. Please try again.');
        }
    } catch (error) {
        console.error('Error adding problem:', error);
        alert('Failed to add problem.');
    }
}


async function deleteProblem(id) {
    if (confirm('Are you sure you want to delete this problem?')) {
        try {
            const response = await fetch(`/api/delete/${id}`, {
                method: 'POST'
            });

            if (response.ok) {
                fetchProblems(); 
            } else {
                alert('Error deleting problem.');
            }
        } catch (error) {
            console.error('Error deleting problem:', error);
            alert('Failed to delete problem.');
        }
    }
}


async function toggleStatus(id) {
    try {
        const response = await fetch(`/api/update/${id}`, {
            method: 'POST'
        });

        if (response.ok) {
            fetchProblems();
        } else {
            alert('Error updating status.');
        }
    } catch (error) {
        console.error('Error updating status:', error);
        alert('Failed to update status.');
    }
}


function renderTable() {
    tableBody.innerHTML = ''; 

    
    const searchTerm = searchInput.value.toLowerCase();
    const filterValue = filterSelect.value;

    
    const filteredProblems = problems.filter(problem => {
        const matchesSearch = problem.name.toLowerCase().includes(searchTerm);
        const matchesFilter = filterValue === 'All' || problem.difficulty === filterValue;
        return matchesSearch && matchesFilter;
    });

    blems.filter(p => p.status === 'Solved').length;
    solvedCountEl.textContent = solvedCount;

   
    if (filteredProblems.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="5" style="text-align:center; color: #6b7280; padding: 2rem;">
                    No problems found. Add your first problem above!
                </td>
            </tr>
        `;
        return;
    }

   
    filteredProblems.forEach(problem => {
        const row = document.createElement('tr');

       
        let badgeClass = '';
        if (problem.difficulty === 'Easy') badgeClass = 'badge-easy';
        else if (problem.difficulty === 'Medium') badgeClass = 'badge-medium';
        else badgeClass = 'badge-hard';

        
        const statusLabel = problem.status === 'Solved' ? 'Solved' : 'Unsolved';
        const statusColor = problem.status === 'Solved' ? 'var(--easy-color)' : 'var(--text-secondary)';

        row.innerHTML = `
            <td style="font-weight: 500;">${problem.name}</td>
            <td><span class="badge ${badgeClass}">${problem.difficulty}</span></td>
            <td>
                <label class="status-toggle">
                    <input type="checkbox" 
                        ${problem.status === 'Solved' ? 'checked' : ''} 
                        onchange="toggleStatus(${problem.id})">
                    <span class="slider"></span>
                    <span style="font-size: 0.9rem; color: ${statusColor};">
                        ${statusLabel}
                    </span>
                </label>
            </td>
            <td>
                ${problem.link 
                    ? `<a href="${problem.link}" target="_blank" class="btn-link">View</a>` 
                    : '<span style="color:#9ca3af; font-size:0.85rem;">-</span>'}
            </td>
            <td>
                <button class="btn-icon btn-delete" onclick="deleteProblem(${problem.id})" title="Delete">
                    &times;
                </button>
            </td>
        `;

        tableBody.appendChild(row);
    });
}