import React, { useState, useRef, useEffect } from 'react';

const FileConverterApp = () => {
  // Authentication state
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [showLogin, setShowLogin] = useState(false);
  
  // File conversion state
  const [selectedFile, setSelectedFile] = useState(null);
  const [conversionType, setConversionType] = useState('pdf-size');
  const [targetSize, setTargetSize] = useState(100);
  const [isConverting, setIsConverting] = useState(false);
  const [conversionResult, setConversionResult] = useState(null);
  
  // History state
  const [conversionHistory, setConversionHistory] = useState([]);
  
  const fileInputRef = useRef(null);

  // Mock user data
  const users = [
    { id: 1, username: 'user1', password: 'pass1', history: [] },
    { id: 2, username: 'user2', password: 'pass2', history: [] }
  ];

  // Load history from localStorage on component mount
  useEffect(() => {
    const savedHistory = localStorage.getItem('conversionHistory');
    if (savedHistory) {
      setConversionHistory(JSON.parse(savedHistory));
    }
  }, []);

  // Save history to localStorage whenever it changes
  useEffect(() => {
    if (conversionHistory.length > 0) {
      localStorage.setItem('conversionHistory', JSON.stringify(conversionHistory));
    }
  }, [conversionHistory]);

  const handleLogin = (e) => {
    e.preventDefault();
    const username = e.target.username.value;
    const password = e.target.password.value;
    
    const foundUser = users.find(u => u.username === username && u.password === password);
    
    if (foundUser) {
      setIsLoggedIn(true);
      setUser(foundUser);
      setShowLogin(false);
      // Load user's history
      if (foundUser.history) {
        setConversionHistory(foundUser.history);
      }
    } else {
      alert('Invalid username or password');
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUser(null);
    setConversionHistory([]);
  };

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file);
      setConversionResult(null);
    }
  };

  const handleConvert = () => {
    if (!selectedFile) {
      alert('Please select a file first');
      return;
    }

    if (!isLoggedIn) {
      setShowLogin(true);
      return;
    }

    setIsConverting(true);
    
    // Simulate conversion process
    setTimeout(() => {
      let resultFile;
      let resultFileName;
      let originalSize = selectedFile.size;
      let newSize;
      
      if (conversionType === 'pdf-size') {
        // Simulate size reduction
        const reductionFactor = targetSize / 100;
        newSize = Math.floor(originalSize * reductionFactor);
        resultFileName = `compressed_${selectedFile.name}`;
        resultFile = { 
          name: resultFileName, 
          size: newSize,
          type: selectedFile.type
        };
      } else if (conversionType === 'pdf-to-word') {
        // Simulate PDF to Word conversion
        const extension = selectedFile.name.split('.').pop();
        resultFileName = selectedFile.name.replace(`.${extension}`, '.docx');
        newSize = originalSize * 1.2; // Simulate size change
        resultFile = { 
          name: resultFileName, 
          size: newSize,
          type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        };
      } else if (conversionType === 'word-to-pdf') {
        // Simulate Word to PDF conversion
        const extension = selectedFile.name.split('.').pop();
        resultFileName = selectedFile.name.replace(`.${extension}`, '.pdf');
        newSize = originalSize * 0.9; // Simulate size change
        resultFile = { 
          name: resultFileName, 
          size: newSize,
          type: 'application/pdf'
        };
      }
      
      // Add to history
      const historyItem = {
        id: Date.now(),
        date: new Date().toISOString(),
        originalFile: selectedFile.name,
        originalSize: formatFileSize(originalSize),
        conversionType,
        resultFile: resultFile.name,
        resultSize: formatFileSize(newSize)
      };
      
      const updatedHistory = [historyItem, ...conversionHistory];
      setConversionHistory(updatedHistory);
      
      // In a real app, we would update the user's history on the server
      if (user) {
        user.history = updatedHistory;
      }
      
      setConversionResult(resultFile);
      setIsConverting(false);
    }, 2000);
  };

  const handleDownload = () => {
    if (conversionResult) {
      alert(`Downloading ${conversionResult.name}`);
      // In a real app, this would actually download the file
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const filterHistoryByDate = (days) => {
    const now = new Date();
    const filtered = conversionHistory.filter(item => {
      const itemDate = new Date(item.date);
      const diffTime = Math.abs(now - itemDate);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays <= days;
    });
    return filtered;
  };

  return (
    <div className="container">
      {/* Header */}
      <header className="header">
        <div className="logo">
          <h1>File Conversion Expert</h1>
        </div>
        <nav className="nav">
          {isLoggedIn ? (
            <div className="user-info">
              <span>Welcome, {user?.username}</span>
              <button onClick={handleLogout} className="logout-btn">Logout</button>
            </div>
          ) : (
            <button onClick={() => setShowLogin(true)} className="login-btn">Login</button>
          )}
        </nav>
      </header>

      {/* Main Content */}
      <main className="main-content">
        {showLogin && (
          <div className="login-modal">
            <div className="login-form">
              <h2>Login to Save Your History</h2>
              <form onSubmit={handleLogin}>
                <div className="form-group">
                  <label htmlFor="username">Username:</label>
                  <input type="text" id="username" name="username" required />
                </div>
                <div className="form-group">
                  <label htmlFor="password">Password:</label>
                  <input type="password" id="password" name="password" required />
                </div>
                <div className="form-actions">
                  <button type="submit">Login</button>
                  <button type="button" onClick={() => setShowLogin(false)}>Cancel</button>
                </div>
              </form>
              <div className="demo-accounts">
                <p>Demo accounts:</p>
                <ul>
                  <li>Username: user1, Password: pass1</li>
                  <li>Username: user2, Password: pass2</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        <div className="converter-card">
          <div className="file-section">
            <h2>Select File</h2>
            <div className="file-input-wrapper">
              <input 
                type="file" 
                ref={fileInputRef}
                onChange={handleFileSelect}
                accept={conversionType === 'word-to-pdf' ? '.doc,.docx' : '.pdf'}
              />
              <button onClick={() => fileInputRef.current.click()}>
                Choose File
              </button>
              {selectedFile && (
                <div className="file-info">
                  <p>Selected: {selectedFile.name}</p>
                  <p>Size: {formatFileSize(selectedFile.size)}</p>
                </div>
              )}
            </div>
          </div>

          <div className="conversion-section">
            <h2>Conversion Options</h2>
            <div className="options">
              <label>
                <input 
                  type="radio" 
                  value="pdf-size" 
                  checked={conversionType === 'pdf-size'} 
                  onChange={() => setConversionType('pdf-size')} 
                />
                Compress PDF Size
              </label>
              
              <label>
                <input 
                  type="radio" 
                  value="pdf-to-word" 
                  checked={conversionType === 'pdf-to-word'} 
                  onChange={() => setConversionType('pdf-to-word')} 
                />
                PDF to Word
              </label>
              
              <label>
                <input 
                  type="radio" 
                  value="word-to-pdf" 
                  checked={conversionType === 'word-to-pdf'} 
                  onChange={() => setConversionType('word-to-pdf')} 
                />
                Word to PDF
              </label>
            </div>

            {conversionType === 'pdf-size' && (
              <div className="size-options">
                <label>
                  Target Size (KB):
                  <input 
                    type="range" 
                    min="50" 
                    max="1000" 
                    value={targetSize} 
                    onChange={(e) => setTargetSize(e.target.value)} 
                  />
                  <span>{targetSize} KB</span>
                </label>
              </div>
            )}
          </div>

          <div className="action-section">
            <button 
              onClick={handleConvert} 
              disabled={!selectedFile || isConverting}
              className="convert-btn"
            >
              {isConverting ? 'Converting...' : 'Convert File'}
            </button>
          </div>

          {conversionResult && (
            <div className="result-section">
              <h2>Conversion Complete!</h2>
              <p>Your file has been converted successfully.</p>
              <p>Original: {selectedFile.name} ({formatFileSize(selectedFile.size)})</p>
              <p>Converted: {conversionResult.name} ({formatFileSize(conversionResult.size)})</p>
              <button onClick={handleDownload} className="download-btn">
                Download Converted File
              </button>
            </div>
          )}
        </div>

        {/* History Section */}
        {isLoggedIn && conversionHistory.length > 0 && (
          <div className="history-section">
            <h2>Conversion History</h2>
            <div className="history-filters">
              <button onClick={() => setConversionHistory(filterHistoryByDate(7))}>
                Last 7 Days
              </button>
              <button onClick={() => setConversionHistory(filterHistoryByDate(30))}>
                Last 30 Days
              </button>
              <button onClick={() => setConversionHistory(filterHistoryByDate(50))}>
                Last 50 Days
              </button>
              <button onClick={() => setConversionHistory(user?.history || [])}>
                Show All
              </button>
            </div>
            <div className="history-list">
              {conversionHistory.map(item => (
                <div key={item.id} className="history-item">
                  <div className="history-date">{new Date(item.date).toLocaleString()}</div>
                  <div className="history-details">
                    <span className="history-filename">{item.originalFile}</span>
                    <span className="history-conversion">({item.conversionType})</span>
                    <span className="history-result">{item.resultFile}</span>
                  </div>
                  <div className="history-sizes">
                    {item.originalSize} → {item.resultSize}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-content">
          <div className="footer-section">
            <h3>File Conversion Expert</h3>
            <p>Your reliable solution for all file conversion needs</p>
          </div>
          <div className="footer-section">
            <h4>Features</h4>
            <ul>
              <li>PDF Size Compression</li>
              <li>PDF to Word Conversion</li>
              <li>Word to PDF Conversion</li>
              <li>50-Day History Tracking</li>
            </ul>
          </div>
          <div className="footer-section">
            <h4>Contact Us</h4>
            <p>Email: support@fileconversionexpert.com</p>
            <p>Phone: +1 (555) 123-4567</p>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; 2023 File Conversion Expert. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

// Add CSS styles
const styles = `
  * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  body {
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    background-color: #f5f5f5;
    color: #333;
    line-height: 1.6;
  }

  .container {
    display: flex;
    flex-direction: column;
    min-height: 100vh;
  }

  /* Header Styles */
  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1rem 2rem;
    background: linear-gradient(135deg, #2c3e50, #3498db);
    color: white;
    box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
  }

  .logo h1 {
    font-size: 1.8rem;
  }

  .nav button {
    padding: 0.5rem 1rem;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-weight: bold;
  }

  .login-btn {
    background-color: #2ecc71;
    color: white;
  }

  .logout-btn {
    background-color: #e74c3c;
    color: white;
  }

  .user-info {
    display: flex;
    align-items: center;
    gap: 1rem;
  }

  /* Main Content Styles */
  .main-content {
    flex: 1;
    padding: 2rem;
    max-width: 1200px;
    margin: 0 auto;
    width: 100%;
  }

  /* Login Modal */
  .login-modal {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 1000;
  }

  .login-form {
    background: white;
    padding: 2rem;
    border-radius: 8px;
    width: 400px;
    max-width: 90%;
  }

  .login-form h2 {
    margin-bottom: 1.5rem;
    text-align: center;
    color: #2c3e50;
  }

  .form-group {
    margin-bottom: 1rem;
  }

  .form-group label {
    display: block;
    margin-bottom: 0.5rem;
    font-weight: bold;
  }

  .form-group input {
    width: 100%;
    padding: 0.5rem;
    border: 1px solid #ddd;
    border-radius: 4px;
  }

  .form-actions {
    display: flex;
    justify-content: space-between;
    margin-top: 1.5rem;
  }

  .form-actions button {
    padding: 0.5rem 1.5rem;
    border: none;
    border-radius: 4px;
    cursor: pointer;
  }

  .form-actions button[type="submit"] {
    background-color: #3498db;
    color: white;
  }

  .form-actions button[type="button"] {
    background-color: #95a5a6;
    color: white;
  }

  .demo-accounts {
    margin-top: 1.5rem;
    padding: 1rem;
    background: #f8f9fa;
    border-radius: 4px;
    font-size: 0.9rem;
  }

  .demo-accounts ul {
    margin-top: 0.5rem;
    padding-left: 1.5rem;
  }

  /* Converter Card */
  .converter-card {
    background: #fff;
    border-radius: 8px;
    padding: 2rem;
    margin-bottom: 2rem;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  }

  .file-section, .conversion-section, .action-section, .result-section {
    margin-bottom: 1.5rem;
  }

  h2 {
    color: #2c3e50;
    margin-bottom: 1rem;
  }

  .file-input-wrapper input[type="file"] {
    display: none;
  }

  .file-input-wrapper button {
    background: #3498db;
    color: white;
    border: none;
    padding: 0.75rem 1.5rem;
    border-radius: 4px;
    cursor: pointer;
    font-size: 1rem;
    margin-right: 1rem;
  }

  .file-info {
    margin-top: 1rem;
    padding: 1rem;
    background: #f9f9f9;
    border-radius: 4px;
  }

  .options label {
    display: block;
    margin-bottom: 0.5rem;
    cursor: pointer;
  }

  .options input[type="radio"] {
    margin-right: 0.5rem;
  }

  .size-options {
    margin-top: 1rem;
  }

  .size-options label {
    display: flex;
    align-items: center;
    gap: 1rem;
  }

  .size-options input[type="range"] {
    flex-grow: 1;
  }

  .convert-btn {
    background: #2ecc71;
    color: white;
    border: none;
    padding: 1rem 2rem;
    border-radius: 4px;
    cursor: pointer;
    font-size: 1.1rem;
    width: 100%;
  }

  .convert-btn:disabled {
    background: #95a5a6;
    cursor: not-allowed;
  }

  .result-section {
    text-align: center;
    padding: 1.5rem;
    background: #e8f5e9;
    border-radius: 4px;
  }

  .download-btn {
    background: #2ecc71;
    color: white;
    border: none;
    padding: 0.75rem 1.5rem;
    border-radius: 4px;
    cursor: pointer;
    font-size: 1rem;
    margin-top: 1rem;
  }

  /* History Section */
  .history-section {
    background: white;
    border-radius: 8px;
    padding: 2rem;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  }

  .history-filters {
    display: flex;
    gap: 1rem;
    margin-bottom: 1.5rem;
  }

  .history-filters button {
    padding: 0.5rem 1rem;
    background: #3498db;
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;
  }

  .history-list {
    max-height: 400px;
    overflow-y: auto;
  }

  .history-item {
    display: flex;
    justify-content: space-between;
    padding: 1rem;
    border-bottom: 1px solid #eee;
  }

  .history-item:hover {
    background: #f9f9f9;
  }

  .history-date {
    color: #7f8c8d;
    font-size: 0.9rem;
    width: 180px;
  }

  .history-details {
    flex: 1;
    display: flex;
    gap: 0.5rem;
  }

  .history-filename {
    font-weight: bold;
  }

  .history-conversion {
    color: #3498db;
  }

  .history-result {
    color: #2ecc71;
  }

  .history-sizes {
    color: #7f8c8d;
  }

  /* Footer Styles */
  .footer {
    background: linear-gradient(135deg, #2c3e50, #3498db);
    color: white;
    padding: 2rem 0 0;
  }

  .footer-content {
    display: flex;
    justify-content: space-around;
    flex-wrap: wrap;
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 2rem;
  }

  .footer-section {
    flex: 1;
    min-width: 250px;
    margin-bottom: 2rem;
    padding: 0 1rem;
  }

  .footer-section h3,
  .footer-section h4 {
    margin-bottom: 1rem;
  }

  .footer-section ul {
    list-style: none;
  }

  .footer-section ul li {
    margin-bottom: 0.5rem;
  }

  .footer-bottom {
    text-align: center;
    padding: 1rem;
    background: rgba(0, 0, 0, 0.2);
    margin-top: 2rem;
  }

  @media (max-width: 768px) {
    .header {
      flex-direction: column;
      text-align: center;
      gap: 1rem;
    }
    
    .footer-content {
      flex-direction: column;
    }
    
    .history-item {
      flex-direction: column;
      gap: 0.5rem;
    }
    
    .history-date {
      width: 100%;
    }
  }
`;

// Inject styles into the document
const styleSheet = document.createElement('style');
styleSheet.innerText = styles;
document.head.appendChild(styleSheet);

export default FileConverterApp;