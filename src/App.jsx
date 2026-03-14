import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import { FileUp, FileCheck2, AlertCircle, Sparkles, Download } from 'lucide-react';

const REQUIRED_COLUMNS = [
  'Flow Name',
  'Date',
  'Message Channel',
  'Status',
  'Total Recipients',
  'Total Placed Order Value',
  'Placed Order Rate',
  'Total Subscription started on ReCharge Value',
  'Subscription started on ReCharge Rate',
  'Unsubscribe Rate',
  'Open Rate',
  'Click Rate',
  'Bounce Rate',
  'Spam Complaints Rate',
  'SMS Failed Delivery Rate',
  'Total Placed Order',
  'Unique Placed Order',
  'Total Subscription started on ReCharge',
  'Unique Subscription started on ReCharge',
  'Total Added to Cart',
  'Added to Cart Rate'
];

function App() {
  const [status, setStatus] = useState('idle'); // idle, processing, success, error
  const [errorMessage, setErrorMessage] = useState('');

  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles.length === 0) return;
    
    const file = acceptedFiles[0];
    setStatus('processing');
    setErrorMessage('');

    if (file.type !== 'text/csv' && !file.name.endsWith('.csv')) {
      setStatus('error');
      setErrorMessage('Please upload a valid CSV file.');
      return;
    }

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        try {
          const data = results.data;
          if (!data || data.length === 0) {
            throw new Error('The CSV file appears to be empty.');
          }

          // Format data: Map each row to only include REQUIRED_COLUMNS in the correct order
          const formattedData = data.map((row) => {
            const newRow = {};
            REQUIRED_COLUMNS.forEach((col) => {
              let val = row[col] !== undefined ? row[col] : '';
              
              if (col.toLowerCase().includes('rate') && val !== '' && !isNaN(Number(val))) {
                newRow[col] = (Number(val) * 100).toFixed(2) + '%';
              } else {
                newRow[col] = val;
              }
            });
            return newRow;
          });

          // Create Excel workbook
          const worksheet = XLSX.utils.json_to_sheet(formattedData, { header: REQUIRED_COLUMNS });
          const workbook = XLSX.utils.book_new();
          XLSX.utils.book_append_sheet(workbook, worksheet, 'Standardized Output');

          // Trigger download
          XLSX.writeFile(workbook, 'standardized_output.xlsx');
          
          setStatus('success');
          
          // Reset status after a few seconds
          setTimeout(() => setStatus('idle'), 4000);
        } catch (error) {
          console.error(error);
          setStatus('error');
          setErrorMessage(error.message || 'An error occurred during processing.');
        }
      },
      error: (error) => {
        setStatus('error');
        setErrorMessage(`Failed to parse CSV: ${error.message}`);
      }
    });
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv']
    },
    multiple: false
  });

  return (
    <div className="app-container">
      <div className="background-effects">
        <div className="glow glow-1"></div>
        <div className="glow glow-2"></div>
      </div>
      
      <main className="main-content">
        <header className="header">
          <div className="title-container">
            <Sparkles className="icon-sparkles" />
            <h1>Klaviyo Formatter</h1>
          </div>
          <p className="subtitle">Instantly standardize your Klaviyo flow reports into ready-to-use Excel files.</p>
        </header>

        <div 
          {...getRootProps()} 
          className={`dropzone ${isDragActive ? 'drag-active' : ''} ${status === 'processing' ? 'processing' : ''}`}
        >
          <input {...getInputProps()} />
          <div className="dropzone-content">
            {status === 'idle' && (
              <>
                <div className="icon-wrapper">
                  <FileUp className="icon-main" />
                </div>
                <h3>Drop your CSV here</h3>
                <p>or click to browse from your computer</p>
                <div className="badge">Only .csv files supported</div>
              </>
            )}
            
            {status === 'processing' && (
              <>
                <div className="spinner"></div>
                <h3>Processing Data</h3>
                <p>Standardizing columns and formatting...</p>
              </>
            )}

            {status === 'success' && (
              <>
                <div className="icon-wrapper success">
                  <FileCheck2 className="icon-main" />
                </div>
                <h3>Conversion Complete!</h3>
                <p>Your Excel file is downloading automatically.</p>
              </>
            )}

            {status === 'error' && (
              <>
                <div className="icon-wrapper error">
                  <AlertCircle className="icon-main" />
                </div>
                <h3>Conversion Failed</h3>
                <p className="error-text">{errorMessage}</p>
                <button className="retry-btn">Try Again</button>
              </>
            )}
          </div>
        </div>

        <div className="features-grid">
          <div className="feature-card">
            <h4>100% Secure</h4>
            <p>Files are processed directly in your browser. No data is ever sent to a server.</p>
          </div>
          <div className="feature-card">
            <h4>Lightning Fast</h4>
            <p>Instantaneous conversion powered by modern web technologies.</p>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
