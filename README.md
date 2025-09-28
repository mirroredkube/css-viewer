# CSV Data Viewer

A modern, responsive web application for viewing and analyzing multiple CSV files in a human-readable format.

## Features

- **Multi-file Support**: Upload and view multiple CSV files simultaneously
- **Drag & Drop Interface**: Easy file upload with drag and drop functionality
- **Smart Data Parsing**: Handles CSV files with proper quote and comma handling
- **Search & Filter**: Global search across all data and column-specific filtering
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Data Type Recognition**: Automatically identifies and styles URLs, dates, and codes
- **Clean UI**: Modern, intuitive interface with smooth animations

## How to Use

1. **Open the Application**: Open `index.html` in your web browser
2. **Upload CSV Files**: 
   - Click the upload area to browse for files, or
   - Drag and drop CSV files directly onto the upload area
3. **View Data**: The data will be displayed in a sortable, searchable table
4. **Search**: Use the search box to find specific data across all columns
5. **Filter**: Select a column and enter a value to filter by that specific field
6. **Navigate**: Scroll horizontally and vertically to view all data

## Supported CSV Formats

The application handles standard CSV files with:
- Comma-separated values
- Quoted fields (handles commas and quotes within fields)
- Headers in the first row
- Multiple files with different column structures (columns are merged)

## Sample Data

A sample CSV file (`sample_data.csv`) is included with financial institution data to demonstrate the application's capabilities.

## Browser Compatibility

- Chrome (recommended)
- Firefox
- Safari
- Edge

## Technical Details

- **Frontend**: Pure HTML, CSS, and JavaScript (no frameworks required)
- **File Processing**: Client-side CSV parsing
- **Data Storage**: All data remains in browser memory (no server required)
- **Responsive**: Mobile-first design with breakpoints for different screen sizes

## File Structure

```
mica-register/
├── index.html          # Main application file
├── script.js           # JavaScript functionality
├── styles.css          # CSS styling
├── sample_data.csv     # Example CSV file
└── README.md           # This file
```

## Customization

The application can be easily customized by modifying:
- `styles.css` for visual appearance
- `script.js` for functionality
- `index.html` for structure

## Privacy & Security

- All data processing happens locally in your browser
- No data is sent to external servers
- Files are not stored permanently
- Refresh the page to clear all data
