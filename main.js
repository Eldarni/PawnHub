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
 
// Local storage keys
const STORAGE_KEYS = {
    PAWNS_DATA: 'rimworld_pawns_data',
    FILE_INFO: 'rimworld_file_info',
};

// DOM elements
const elements = {
    dropZone: null,
    fileInput: null,
    fileInfo: null,
    fileName: null,
    clearBtn: null,
    resultsSection: null,
    pawnsTableBody: null,
    downloadBtn: null,
    errorMessage: null,
    errorText: null,
    manualUploadBtn: null,
};

// Initialize DOM elements
function initializeElements() {
    elements.dropZone = document.getElementById('dropZone');
    elements.fileInput = document.getElementById('fileInput');
    elements.fileInfo = document.getElementById('fileInfo');
    elements.fileName = document.getElementById('fileName');
    elements.clearBtn = document.getElementById('clearBtn');
    elements.resultsSection = document.getElementById('resultsSection');
    elements.pawnsTableBody = document.getElementById('pawnsTableBody');
    elements.downloadBtn = document.getElementById('downloadBtn');
    elements.errorMessage = document.getElementById('errorMessage');
    elements.errorText = document.getElementById('errorText');
    elements.manualUploadBtn = document.getElementById('manualUploadBtn');
}

// Local storage functions
function saveToLocalStorage(data, key) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
        console.warn('Failed to save to localStorage:', error);
    }
}

function loadFromLocalStorage(key) {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : null;
    } catch (error) {
        console.warn('Failed to load from localStorage:', error);
        return null;
    }
}

function clearLocalStorage() {
    try {
        localStorage.removeItem(STORAGE_KEYS.PAWNS_DATA);
        localStorage.removeItem(STORAGE_KEYS.FILE_INFO);
    } catch (error) {
        console.warn('Failed to clear localStorage:', error);
    }
}

function savePawnsData(pawns, fileName) {
    const fileInfo = {
        fileName: fileName,
        uploadDate: new Date().toISOString(),
        displayDate: new Date().toLocaleString(),
    };
    
    saveToLocalStorage(pawns, STORAGE_KEYS.PAWNS_DATA);
    saveToLocalStorage(fileInfo, STORAGE_KEYS.FILE_INFO);
}

function loadSavedData() {
    const savedPawns = loadFromLocalStorage(STORAGE_KEYS.PAWNS_DATA);
    const savedFileInfo = loadFromLocalStorage(STORAGE_KEYS.FILE_INFO);
    
    return { savedPawns, savedFileInfo };
}

function displaySavedFileInfo(fileInfo) {
    if (fileInfo) {
        elements.fileName.textContent = `${fileInfo.fileName} (uploaded ${fileInfo.displayDate})`;
        elements.fileInfo.style.display = 'flex';
    }
}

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
        showLoading();
        
        const text = await readFileAsText(file);
        const pawns = await parseRimWorldSave(text);
        
        pawnsData = pawns;
        savePawnsData(pawns, file.name);
        displayPawns(pawns);
        elements.resultsSection.style.display = 'block';
        
    } catch (error) {
        console.error('Error parsing file:', error);
        showError('Failed to parse the save file. Please ensure it\'s a valid RimWorld save.');
    }
}

function handleFile(file) {
    if (!validateFile(file)) {
        showError('Please select a valid RimWorld save file (.rws)');
        return;
    }
    
    currentFile = file;
    elements.fileName.textContent = file.name;
    elements.fileInfo.style.display = 'flex';
    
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





// UI state functions
function clearFile() {
    currentFile = null;
    pawnsData = [];
    elements.fileInput.value = '';
    elements.fileInfo.style.display = 'none';
    elements.resultsSection.style.display = 'none';
    clearLocalStorage();
}

function showError(message) {
    alert(message); //TODO:make better
}

function showLoading() {
    elements.dropZone.classList.add('loading');
}

function hideLoading() {
    elements.dropZone.classList.remove('loading');
}

// Event handlers
function setupDropZoneHandlers() {
    // Global drag events to show/hide dropzone
    document.addEventListener('dragenter', handleDragEnter);
    document.addEventListener('dragover', handleDragOver);
    document.addEventListener('dragleave', handleDragLeave);
    document.addEventListener('drop', handleDrop);
    
    // Dropzone click event
    elements.dropZone.addEventListener('click', () => {
        elements.fileInput.click();
    });
}

function handleDragEnter(e) {
    e.preventDefault();
    e.stopPropagation();
    
    if (!elements.dropZone.classList.contains('fullscreen')) {
        elements.dropZone.classList.add('fullscreen');
        elements.dropZone.style.display = 'flex';
    }
}

function handleDragOver(e) {
    e.preventDefault();
    e.stopPropagation();
    
    elements.dropZone.classList.add('dragover');
}

function handleDragLeave(e) {
    e.preventDefault();
    e.stopPropagation();
    
    // Only hide if leaving the window entirely
    if (!e.relatedTarget || e.relatedTarget === document.body) {
        elements.dropZone.classList.remove('dragover');
        elements.dropZone.classList.remove('fullscreen');
        elements.dropZone.style.display = 'none';
    }
}

function handleDrop(e) {
    e.preventDefault();
    e.stopPropagation();
    
    elements.dropZone.classList.remove('dragover');
    elements.dropZone.classList.remove('fullscreen');
    elements.dropZone.style.display = 'none';
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
        handleFile(files[0]);
    }
}

function setupFileInputHandler() {
    elements.fileInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            handleFile(e.target.files[0]);
        }
    });
}

//
function setupButtonHandlers() {

    //
    document.querySelector('button[data-action="open-save"]').addEventListener('click', () => {
        elements.fileInput.click();
    });

    //
    document.querySelector('a[data-action="open-save"]').addEventListener('click', (event) => {
        event.preventDefault();
        elements.fileInput.click();
    });

    //
    elements.clearBtn.addEventListener('click', clearFile);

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

//
function loadSavedDataOnStartup() {
    const { savedPawns, savedFileInfo } = loadSavedData();
    
    if (savedPawns && savedPawns.length > 0) {
        pawnsData = savedPawns;
        displayPawns(savedPawns);
        elements.resultsSection.style.display = 'block';
        displaySavedFileInfo(savedFileInfo);
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    initializeElements();
    setupDropZoneHandlers();
    setupFileInputHandler();
    setupRotatingTitle();
    setupButtonHandlers();
    setupHelpButton();
    setupDownloadButton();
    setupTableSorting();
    loadSavedDataOnStartup();
});
