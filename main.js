// RimWorld Pawn Extractor - Main JavaScript
import { parseRimWorldSave } from './xml-parser.js';

//
const titles = [
    'Pawn Be Good Now',
    'RimWorld Pawn Skill Extractor',
    'SkillScanner 3000',
    'RimSave Analyzer',
    'Know Thy Pawn',
    'Pawnalyzer',
    'Rimsight',
    'Pawn Peek',
    'Skillz of the Rim',
    'The Rim Reaper',
    'StatStalker',
    'RimData Forge',
    'PawnHub',
    'RimSkillz',
    'Big Brain Colonist',
    'RimStatz',
    'Skill Issue Viewer',
    'Pawn.exe',
    'RimWorld Save Sniffer',
    'The Rim Reaper',
    'Rimalyzer',
    'Colonist Skillz 4 Dayz',
    'RimJob Market',
    'Skillz or Killz',
    'PawnStar',
    'SkillzCheck.exe',
    'RimLeaks',
    'Pawnalyzer Deluxe™',
    'RimWorld Talent Solutions',
    'Pawn Performance Analytics',
    'The Colonist Competency Index',
    'RimWorld Workforce Insights',
    'PawnIQ',
];

// Store the current data we have loaded (mainly for sorting)
let pawnsData = [];

// Sorting functionality
let currentSortColumn = null;
let currentSortDirection = 'asc';

// File handling functions
function readFileAsText(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target.result);
        reader.onerror = (e) => reject(e);
        reader.readAsText(file);
    });
}

function validateFile(file) {
    return file.name.toLowerCase().endsWith('.rws');
}

async function parseFile(file) {
    try {
        
        //
        const text = await readFileAsText(file);
        const pawns = await parseRimWorldSave(text);
        
        //
        pawnsData = pawns;

        //
        displayPawns(pawns);

        //
        document.querySelector('.results-section').style.display = 'block';
        
    } catch (error) {
        console.error('Error parsing file:', error);
        showError('Failed to parse the save file. Please ensure it\'s a valid RimWorld save.');
    }
}

function handleFile(file) {

    //    
    if (!validateFile(file)) {
        showError('Please select a valid RimWorld save file (.rws)');
        return;
    }
        
    //
    parseFile(file);

}

// Display the main table with the pawns and their skills
function displayPawns(pawns) {

    //
    const pawnsTableBody = document.querySelector('[data-name="pawns-table"] tbody');

    //
    pawnsTableBody.innerHTML = '';
    
    //
    if (pawns.length === 0) {
        showError('No pawns found in the save file.');
        return;
    }
    
    //
    pawns.forEach(pawn => {
        
        //
        const row = document.createElement('tr');
        
        //
        const nameCell = document.createElement('td');
        nameCell.textContent = pawn.name;
        row.appendChild(nameCell);
        
        //skills
        const skills = ['shooting', 'melee', 'construction', 'mining', 'cooking', 'plants', 'animals', 'crafting', 'artistic', 'medicine', 'social', 'intellectual'];
        
        //i also want to highlight the best 3 and worst 3 skills - with a different color (but i also want to ignore shooting and melee)
        const bestSkills = Array.from(skills).filter(skill => skill !== 'shooting' && skill !== 'melee').sort((a, b) => pawn[b].level - pawn[a].level).slice(0, 3);
        const worstSkills = Array.from(skills).filter(skill => skill !== 'shooting' && skill !== 'melee').sort((a, b) => pawn[a].level - pawn[b].level).slice(0, 3);

        //
        skills.forEach(skill => {

            //
            const cell = document.createElement('td');

            //
            if (bestSkills.includes(skill)) {
                cell.classList.add('best-skill');
            }

            //
            if (worstSkills.includes(skill)) {
                cell.classList.add('worst-skill');
            }

            //
            cell.setAttribute('title', pawn[skill].level);
            cell.setAttribute('data-level', pawn[skill].level);
            cell.setAttribute('data-passion', pawn[skill].passion);

            //
            const passionSpan = document.createElement('span');
            passionSpan.textContent = '*'.repeat(pawn[skill].passion);
            cell.appendChild(passionSpan);

            //
            const levelSpan = document.createElement('span');
            levelSpan.textContent = pawn[skill].level;
            cell.appendChild(levelSpan);

            //
            row.appendChild(cell);

        });

        //
        pawnsTableBody.appendChild(row);

    });

}

//
function setupTableSorting() {
    document.querySelectorAll('[data-name="pawns-table"] th').forEach((header, index) => {
        if (index === 0) {
            header.classList.add('sortable');
            header.addEventListener('click', () => sortTable('name', index));
        } else {
            header.classList.add('sortable');
            header.addEventListener('click', () => sortTable('skill', index, header.dataset.columnName));
        }
    });
}

//
function sortTable(sortType, columnIndex, skillName = null) {
    
    //
    const headers = document.querySelectorAll('[data-name="pawns-table"] th');
    
    //
    headers.forEach(header => {
        header.classList.remove('sort-asc', 'sort-desc');
    });
    
    //
    if (currentSortColumn === columnIndex) {
        currentSortDirection = currentSortDirection === 'asc' ? 'desc' : 'asc';
    } else {
        currentSortDirection = ((columnIndex === 0) ? 'asc' : 'desc');
    }
    
    //
    currentSortColumn = columnIndex;
    
    // Add sort class to current header
    headers[columnIndex].classList.add(`sort-${currentSortDirection}`);
    
    // Sort the data
    let sortedPawns;
    
    if (sortType === 'name') {
        sortedPawns = [...pawnsData].sort((a, b) => {
            const result = a.name.localeCompare(b.name);
            return currentSortDirection === 'asc' ? result : -result;
        });
    } else if (sortType === 'skill' && skillName) {
        sortedPawns = [...pawnsData].sort((a, b) => {
            const result = a[skillName].level - b[skillName].level;
            return currentSortDirection === 'asc' ? result : -result;
        });
    } 
    
    //
    displayPawns(sortedPawns);

}

function showError(message) {
    alert(message); //TODO:make better
}

//
function setupRotatingTitle() {

    //
    const title = document.querySelector('[data-name="main-title"]');
    
    //
    const random_int = (min, max) => {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    //
    const updateTitle = () => {
        document.title =title.textContent = titles[random_int(0, titles.length - 1)];
        setTimeout(updateTitle, 1000 * random_int(20, 60));
    }

    //
    updateTitle();

}

// Setup the open save stuff - drag and drop, button, etc.
function setupOpenSaveHandlers() {

    //
    const dropzone = document.querySelector('.drop-zone');

    //
    const handleDragEnter = function(event) {

        //
        event.preventDefault();
        event.stopPropagation();
        
        //
        dropzone.style.display = 'flex';
        
    }
    
    //
    const handleDragOver = function(event) {

        //
        event.preventDefault();
        event.stopPropagation();
        
        //
        dropzone.classList.add('dragover');
        
    }
    
    //
    const handleDragLeave = function(event) {

        //
        event.preventDefault();
        event.stopPropagation();
        
        // Only hide if leaving the window entirely
        if (!event.relatedTarget || event.relatedTarget === document.body) {
            dropzone.classList.remove('dragover');
            dropzone.style.display = 'none';
        }
    }
    
    //
    const handleDrop = function(event) {

        //
        event.preventDefault();
        event.stopPropagation();
        
        //
        dropzone.classList.remove('dragover');
        dropzone.style.display = 'none';
        
        //
        const files = event.dataTransfer.files;
        if (files.length > 0) {
            handleFile(files[0]);
        }

    }
    
    //
    document.querySelector('button[data-action="open-save"]').addEventListener('click', () => {
        document.querySelector('input[name="upload-save-file"]').click();
    });

    //
    document.querySelector('a[data-action="open-save"]').addEventListener('click', (event) => {
        event.preventDefault();
        document.querySelector('input[name="upload-save-file"]').click();
    });

    //
    document.addEventListener('dragenter', handleDragEnter);
    document.addEventListener('dragover', handleDragOver);
    document.addEventListener('dragleave', handleDragLeave);
    document.addEventListener('drop', handleDrop);
    
    //
    document.querySelector('input[name="upload-save-file"]').addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            handleFile(e.target.files[0]);
        }
    });

}

//
function setupHelpButton() {

    //
    document.querySelector('button[data-action="show-help"]').addEventListener('click', () => {
        document.querySelector('[data-name="help-modal"]').style.display = null;
    });

    //
    document.querySelector('[data-name="help-modal"]').addEventListener('click', (e) => {
        if (e.target === document.querySelector('[data-name="help-modal"]')) {
            document.querySelector('[data-name="help-modal"]').style.display = 'none';
        }
    });

    //
    document.querySelectorAll('.help-content code').forEach(codeElement => {
        codeElement.addEventListener('click', async () => {

            //
            await navigator.clipboard.writeText(codeElement.textContent);
            
            //
            codeElement.classList.add('copied');
            
            //
            setTimeout(() => {
                codeElement.classList.remove('copied');
            }, 2000);
            
        });
    });

}

//
function setupDownloadButton() {
    document.querySelector('button[data-action="download-csv"]').addEventListener('click', () => {

        //
        const headers = ['Name', 'Shooting', 'Melee', 'Construction', 'Mining', 'Cooking', 'Plants', 'Animals', 'Crafting', 'Artistic', 'Medicine', 'Social', 'Intellectual'];
        const skills  = ['shooting', 'melee', 'construction', 'mining', 'cooking', 'plants', 'animals', 'crafting', 'artistic', 'medicine', 'social', 'intellectual'];
        
        //
        let csv = headers.join(',') + '\n';
        
        //
        pawnsData.forEach(pawn => {
            const row = [pawn.name];
            
            skills.forEach(skill => {
                const value = `${pawn[skill].level}${'*'.repeat(pawn[skill].passion)}`;
                row.push(value);
            });
            
            csv += row.map(value => `"${value}"`).join(',') + '\n';
        });

        //
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        
        if (link.download !== undefined) {
            const url = URL.createObjectURL(blob);
            link.setAttribute('href', url);
            link.setAttribute('download', `rimworld-pawns-${new Date().toISOString().split('T')[0]}.csv`);
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }

    });
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    setupRotatingTitle();
    setupOpenSaveHandlers();
    setupHelpButton();
    setupDownloadButton();
    setupTableSorting();
});
