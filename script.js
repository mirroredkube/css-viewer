class CSVViewer {
    constructor() {
        this.data = [];
        this.filteredData = [];
        this.allColumns = new Set();
        this.initializeEventListeners();
    }

    initializeEventListeners() {
        const uploadArea = document.getElementById('uploadArea');
        const fileInput = document.getElementById('fileInput');
        const searchInput = document.getElementById('searchInput');
        const columnFilter = document.getElementById('columnFilter');
        const columnValue = document.getElementById('columnValue');

        // File upload events
        uploadArea.addEventListener('click', () => fileInput.click());
        uploadArea.addEventListener('dragover', this.handleDragOver.bind(this));
        uploadArea.addEventListener('drop', this.handleDrop.bind(this));
        fileInput.addEventListener('change', this.handleFileSelect.bind(this));

        // Search and filter events
        searchInput.addEventListener('input', this.handleSearch.bind(this));
        columnValue.addEventListener('input', this.handleColumnFilter.bind(this));
    }

    handleDragOver(e) {
        e.preventDefault();
        e.currentTarget.classList.add('drag-over');
    }

    handleDrop(e) {
        e.preventDefault();
        e.currentTarget.classList.remove('drag-over');
        const files = Array.from(e.dataTransfer.files).filter(file => 
            file.type === 'text/csv' || file.name.endsWith('.csv')
        );
        this.processFiles(files);
    }

    handleFileSelect(e) {
        const files = Array.from(e.target.files);
        this.processFiles(files);
    }

    async processFiles(files) {
        if (files.length === 0) return;

        const uploadArea = document.getElementById('uploadArea');
        uploadArea.innerHTML = '<div class="loading">Processing files...</div>';

        try {
            for (const file of files) {
                const csvData = await this.parseCSV(file);
                this.data.push(...csvData);
            }

            this.extractColumns();
            this.filteredData = [...this.data];
            this.renderTable();
            this.updateControls();
            this.showDataSection();

        } catch (error) {
            console.error('Error processing files:', error);
            this.showError('Error processing CSV files. Please check the file format.');
        }
    }

    parseCSV(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const text = e.target.result;
                    const lines = text.split('\n').filter(line => line.trim());
                    
                    if (lines.length === 0) {
                        resolve([]);
                        return;
                    }

                    // Parse header
                    const headers = this.parseCSVLine(lines[0]);
                    
                    // Parse data rows
                    const data = [];
                    for (let i = 1; i < lines.length; i++) {
                        const values = this.parseCSVLine(lines[i]);
                        if (values.length === headers.length) {
                            const row = {};
                            headers.forEach((header, index) => {
                                row[header] = values[index] || '';
                            });
                            data.push(row);
                        }
                    }

                    resolve(data);
                } catch (error) {
                    reject(error);
                }
            };
            reader.onerror = () => reject(new Error('Failed to read file'));
            reader.readAsText(file);
        });
    }

    parseCSVLine(line) {
        const result = [];
        let current = '';
        let inQuotes = false;
        
        for (let i = 0; i < line.length; i++) {
            const char = line[i];
            
            if (char === '"') {
                inQuotes = !inQuotes;
            } else if (char === ',' && !inQuotes) {
                result.push(current.trim());
                current = '';
            } else {
                current += char;
            }
        }
        
        result.push(current.trim());
        return result;
    }

    extractColumns() {
        this.allColumns.clear();
        this.data.forEach(row => {
            Object.keys(row).forEach(key => this.allColumns.add(key));
        });
    }

    renderTable() {
        const tableHead = document.getElementById('tableHead');
        const tableBody = document.getElementById('tableBody');
        
        // Clear existing content
        tableHead.innerHTML = '';
        tableBody.innerHTML = '';

        if (this.filteredData.length === 0) {
            this.showEmptyState();
            return;
        }

        // Create header
        const headerRow = document.createElement('tr');
        Array.from(this.allColumns).forEach(column => {
            const th = document.createElement('th');
            th.textContent = this.formatColumnName(column);
            th.title = column; // Show full column name on hover
            headerRow.appendChild(th);
        });
        tableHead.appendChild(headerRow);

        // Create data rows
        this.filteredData.forEach((row, index) => {
            const tr = document.createElement('tr');
            tr.dataset.index = index;
            
            Array.from(this.allColumns).forEach(column => {
                const td = document.createElement('td');
                const value = row[column] || '';
                td.textContent = value;
                td.title = value; // Show full content on hover
                
                // Add special styling for certain types of data
                if (this.isUrl(value)) {
                    td.classList.add('url-cell');
                } else if (this.isDate(value)) {
                    td.classList.add('date-cell');
                } else if (this.isCode(value)) {
                    td.classList.add('code-cell');
                }
                
                tr.appendChild(td);
            });
            tableBody.appendChild(tr);
        });
    }

    formatColumnName(column) {
        return column
            .replace(/_/g, ' ')
            .replace(/([A-Z])/g, ' $1')
            .replace(/^./, str => str.toUpperCase())
            .trim();
    }

    isUrl(value) {
        return /^https?:\/\//.test(value);
    }

    isDate(value) {
        return /^\d{1,2}\/\d{1,2}\/\d{4}/.test(value);
    }

    isCode(value) {
        return /^[A-Z]{2}$/.test(value) || /^[A-Z0-9]{20}$/.test(value);
    }

    handleSearch(e) {
        const searchTerm = e.target.value.toLowerCase();
        this.filteredData = this.data.filter(row => {
            return Object.values(row).some(value => 
                value.toLowerCase().includes(searchTerm)
            );
        });
        this.renderTable();
        this.updateRecordCount();
    }

    handleColumnFilter(e) {
        const column = document.getElementById('columnFilter').value;
        const value = e.target.value.toLowerCase();
        
        if (!column || !value) {
            this.filteredData = [...this.data];
        } else {
            this.filteredData = this.data.filter(row => 
                (row[column] || '').toLowerCase().includes(value)
            );
        }
        
        this.renderTable();
        this.updateRecordCount();
    }

    updateControls() {
        const columnFilter = document.getElementById('columnFilter');
        columnFilter.innerHTML = '<option value="">Filter by column...</option>';
        
        Array.from(this.allColumns).forEach(column => {
            const option = document.createElement('option');
            option.value = column;
            option.textContent = this.formatColumnName(column);
            columnFilter.appendChild(option);
        });

        this.updateFileCount();
        this.updateRecordCount();
    }

    updateFileCount() {
        const fileCount = document.getElementById('fileCount');
        const uniqueFiles = new Set(this.data.map(row => row._sourceFile || 'Unknown')).size;
        fileCount.textContent = `${uniqueFiles} file${uniqueFiles !== 1 ? 's' : ''} loaded`;
    }

    updateRecordCount() {
        const recordCount = document.getElementById('recordCount');
        recordCount.textContent = `${this.filteredData.length} record${this.filteredData.length !== 1 ? 's' : ''}`;
    }

    showDataSection() {
        document.getElementById('controls').style.display = 'block';
        document.getElementById('dataSection').style.display = 'block';
        document.getElementById('emptyState').style.display = 'none';
    }

    showEmptyState() {
        document.getElementById('dataSection').style.display = 'none';
        document.getElementById('emptyState').style.display = 'block';
    }

    showError(message) {
        const uploadArea = document.getElementById('uploadArea');
        uploadArea.innerHTML = `
            <div class="error">
                <svg class="error-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10"></circle>
                    <line x1="15" y1="9" x2="9" y2="15"></line>
                    <line x1="9" y1="9" x2="15" y2="15"></line>
                </svg>
                <h3>Error</h3>
                <p>${message}</p>
                <button onclick="location.reload()">Try Again</button>
            </div>
        `;
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    new CSVViewer();
});
