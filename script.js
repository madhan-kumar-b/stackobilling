// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    console.log('STACKO Bill Generator initializing...');
    
    // Set default bill number and date
    generateBillNumber();
    setCurrentDate();
    
    // Add event listeners
    setupEventListeners();
    
    // Calculate totals when page loads
    calculateTotals();
    
    // Handle logo fallback
    handleLogoFallback();
    
    // Check Excel library availability
    checkExcelLibrary();
    
    console.log('STACKO Bill Generator initialized successfully');
    console.log('Add Course button available:', !!document.getElementById('addItem'));
});

// Check if Excel library is properly loaded
function checkExcelLibrary() {
    setTimeout(() => {
        if (typeof XLSX === 'undefined') {
            console.error('XLSX library failed to load');
            // Show a warning message to user
            const warningDiv = document.createElement('div');
            warningDiv.style.cssText = `
                position: fixed;
                top: 10px;
                right: 10px;
                background: #f56565;
                color: white;
                padding: 10px 15px;
                border-radius: 8px;
                font-size: 14px;
                z-index: 1000;
                box-shadow: 0 4px 8px rgba(0,0,0,0.2);
            `;
            warningDiv.textContent = '⚠️ Excel download may not work. Please refresh the page.';
            document.body.appendChild(warningDiv);
            
            // Remove warning after 5 seconds
            setTimeout(() => {
                if (warningDiv.parentNode) {
                    warningDiv.parentNode.removeChild(warningDiv);
                }
            }, 5000);
        } else {
            console.log('XLSX library loaded successfully');
        }
    }, 1000); // Wait 1 second for libraries to load
}

// Generate a unique bill number
function generateBillNumber() {
    const billNumber = 'STACKO-' + Date.now().toString().slice(-6);
    document.getElementById('billNumber').value = billNumber;
}

// Set current date
function setCurrentDate() {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('billDate').value = today;
}

// Setup event listeners
function setupEventListeners() {
    // Form submission
    document.getElementById('billForm').addEventListener('submit', function(e) {
        e.preventDefault();
        generateBillPreview();
    });
    
    // Auto-calculate totals when course details change
    document.addEventListener('input', function(e) {
        if (e.target.classList.contains('item-quantity')) {
            calculateItemTotal(e.target);
            calculateTotals();
        }
    });
    
    // Add Course button event listener (backup to onclick)
    const addItemButton = document.getElementById('addItem');
    if (addItemButton) {
        addItemButton.addEventListener('click', function() {
            console.log('Add Course button clicked');
            addItem();
        });
    }
    
    // Setup initial course row event listeners
    setupCourseEventListeners();
}

// Setup event listeners for existing course rows
function setupCourseEventListeners() {
    document.querySelectorAll('.item-quantity').forEach(input => {
        input.addEventListener('input', function(e) {
            calculateItemTotal(e.target);
            calculateTotals();
        });
    });
}

// Add new item row
function addItem() {
    try {
        console.log('Adding new course item...');
        const itemsList = document.getElementById('itemsList');
        
        if (!itemsList) {
            console.error('itemsList element not found');
            alert('Error: Cannot find items list element');
            return;
        }
        
        const newItem = document.createElement('div');
        newItem.className = 'item-row';
        newItem.innerHTML = `
            <input type="text" placeholder="Course Name" class="item-description" required>
            <input type="number" placeholder="Course Amount" class="item-quantity" step="0.01" min="0" required>
            <span class="item-total">$0.00</span>
            <button type="button" class="remove-item" onclick="removeItem(this)">×</button>
        `;
        
        itemsList.appendChild(newItem);
        
        // Add event listener for the new quantity input
        const quantityInput = newItem.querySelector('.item-quantity');
        if (quantityInput) {
            quantityInput.addEventListener('input', function(e) {
                calculateItemTotal(e.target);
                calculateTotals();
            });
        }
        
        console.log('New course item added successfully');
        
        // Focus on the course name input
        const courseNameInput = newItem.querySelector('.item-description');
        if (courseNameInput) {
            setTimeout(() => courseNameInput.focus(), 100);
        }
        
    } catch (error) {
        console.error('Error adding new course item:', error);
        alert('Error adding new course: ' + error.message);
    }
}

// Remove item row
function removeItem(button) {
    const itemRow = button.parentElement;
    itemRow.remove();
    calculateTotals();
}

// Calculate individual item total
function calculateItemTotal(input) {
    const itemRow = input.parentElement;
    const amount = parseFloat(itemRow.querySelector('.item-quantity').value) || 0;
    
    itemRow.querySelector('.item-total').textContent = formatCurrency(amount);
}

// Calculate all totals
function calculateTotals() {
    let total = 0;
    
    // Calculate total from all courses
    document.querySelectorAll('.item-row').forEach(row => {
        const amount = parseFloat(row.querySelector('.item-quantity').value) || 0;
        total += amount;
    });
    
    // Update display
    document.getElementById('total').textContent = formatCurrency(total);
}

// Format currency
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

// Generate bill preview
function generateBillPreview() {
    // Validate form first
    if (!validateForm()) {
        return;
    }
    
    // Get form data
    const formData = getFormData();
    
    // Populate preview
    populateBillPreview(formData);
    
    // Show preview and enable download
    document.getElementById('billPreview').style.display = 'block';
    document.getElementById('downloadPDF').disabled = false;
    
    // Enable Excel download button
    const excelButton = document.getElementById('downloadExcel');
    if (excelButton) {
        excelButton.disabled = false;
        console.log('Excel download button enabled');
    }
    
    // Auto-save to local storage
    saveToExcel(formData);
    
    // Scroll to preview
    document.getElementById('billPreview').scrollIntoView({ 
        behavior: 'smooth' 
    });
}

// Validate form
function validateForm() {
    const form = document.getElementById('billForm');
    const requiredFields = form.querySelectorAll('[required]');
    let isValid = true;
    
    requiredFields.forEach(field => {
        if (!field.value.trim()) {
            field.style.borderColor = '#e53e3e';
            isValid = false;
        } else {
            field.style.borderColor = '#e2e8f0';
        }
    });
    
    // Check if at least one course exists
    const itemRows = document.querySelectorAll('.item-row');
    if (itemRows.length === 0) {
        alert('Please add at least one course to the bill.');
        return false;
    }
    
    // Check if all courses are properly filled
    let itemsValid = true;
    itemRows.forEach(row => {
        const description = row.querySelector('.item-description').value.trim();
        const amount = row.querySelector('.item-quantity').value;
        
        if (!description || !amount) {
            itemsValid = false;
            row.style.borderColor = '#e53e3e';
        } else {
            row.style.borderColor = '#e2e8f0';
        }
    });
    
    if (!itemsValid) {
        alert('Please fill in all course details.');
        return false;
    }
    
    if (!isValid) {
        alert('Please fill in all required fields.');
        return false;
    }
    
    return true;
}

// Get form data
function getFormData() {
    const data = {
        billNumber: document.getElementById('billNumber').value,
        billDate: document.getElementById('billDate').value,
        customer: {
            name: document.getElementById('customerName').value,
            email: document.getElementById('customerEmail').value,
            phone: document.getElementById('customerPhone').value,
            address: document.getElementById('customerAddress').value
        },
        items: [],
        totals: {
            total: 0
        }
    };
    
    // Get courses
    document.querySelectorAll('.item-row').forEach(row => {
        const description = row.querySelector('.item-description').value.trim();
        const amount = parseFloat(row.querySelector('.item-quantity').value);
        
        data.items.push({
            description,
            amount,
            total: amount
        });
        
        data.totals.total += amount;
    });
    
    return data;
}

// Populate bill preview
function populateBillPreview(data) {
    // Bill info
    document.getElementById('previewBillNumber').textContent = data.billNumber;
    document.getElementById('previewDate').textContent = formatDate(data.billDate);
    
    // Customer info
    const customerDiv = document.getElementById('previewCustomer');
    customerDiv.innerHTML = `
        <p><strong>${data.customer.name}</strong></p>
        ${data.customer.email ? `<p>${data.customer.email}</p>` : ''}
        ${data.customer.phone ? `<p>${data.customer.phone}</p>` : ''}
        ${data.customer.address ? `<p>${data.customer.address}</p>` : ''}
    `;
    
    // Courses
    const itemsBody = document.getElementById('previewItemsBody');
    itemsBody.innerHTML = '';
    
    data.items.forEach(item => {
        const row = itemsBody.insertRow();
        row.innerHTML = `
            <td>${item.description}</td>
            <td>${formatCurrency(item.amount)}</td>
            <td>${formatCurrency(item.total)}</td>
        `;
    });
    
    // Totals
    document.getElementById('previewTotal').textContent = formatCurrency(data.totals.total);
}

// Format date
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
}

// Download bill as PDF
function downloadBill() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    // Get form data
    const data = getFormData();
    
    // Minimalistic PDF styling - Clean and Simple
    const primaryColor = [45, 55, 72]; // #2d3748 (Dark Gray)
    const lightColor = [160, 174, 192]; // #a0aec0 (Light Gray)
    const textColor = [26, 32, 44]; // #1a202c (Dark text)
    const lightTextColor = [113, 128, 150]; // #718096 (Medium Gray)
    const borderColor = [226, 232, 240]; // #e2e8f0 (Light border)
    const backgroundColor = [255, 255, 255]; // #ffffff (Pure white)
    
    // Clean white background
    doc.setFillColor(...backgroundColor);
    doc.rect(0, 0, 210, 297, 'F'); // A4 size background
    
    // Minimalistic header - No background, just clean typography
    doc.setFontSize(32);
    doc.setTextColor(...primaryColor);
    doc.text('STACKO', 20, 35);
    
    doc.setFontSize(11);
    doc.setTextColor(...lightTextColor);
    doc.text('Institutions and Web Development', 20, 45);
    doc.text('stackoindustries@gmail.com', 20, 52);
    doc.text('WhatsApp: 9751987380', 20, 59);
    
    // Simple Invoice section - Right aligned, no boxes
    doc.setFontSize(24);
    doc.setTextColor(...primaryColor);
    doc.text('INVOICE', 150, 35);
    
    doc.setFontSize(10);
    doc.setTextColor(...textColor);
    doc.text(`${data.billNumber}`, 150, 45);
    doc.text(`${formatDate(data.billDate)}`, 150, 52);
    
    // Single clean separator line
    doc.setDrawColor(...borderColor);
    doc.setLineWidth(1);
    doc.line(20, 70, 190, 70);
    
    // Minimalistic customer section
    let yPos = 85;
    
    // Simple "Bill To" label - no background
    doc.setFontSize(10);
    doc.setTextColor(...lightTextColor);
    doc.text('BILL TO', 20, yPos);
    
    yPos += 10;
    
    // Clean customer details - no boxes or borders
    doc.setFontSize(12);
    doc.setTextColor(...textColor);
    doc.text(data.customer.name, 20, yPos);
    
    yPos += 8;
    if (data.customer.email) {
        doc.setFontSize(9);
        doc.setTextColor(...lightTextColor);
        doc.text(data.customer.email, 20, yPos);
        yPos += 6;
    }
    
    if (data.customer.phone) {
        doc.setFontSize(9);
        doc.setTextColor(...lightTextColor);
        doc.text(data.customer.phone, 20, yPos);
        yPos += 6;
    }
    
    if (data.customer.address) {
        doc.setFontSize(9);
        doc.setTextColor(...lightTextColor);
        doc.text(data.customer.address, 20, yPos);
        yPos += 6;
    }
    
    // Clean, minimal table design
    yPos = Math.max(yPos + 30, 140);
    
    // Simple table header - just typography, no backgrounds
    doc.setFontSize(9);
    doc.setTextColor(...lightTextColor);
    doc.text('DESCRIPTION', 20, yPos);
    doc.text('AMOUNT', 130, yPos);
    doc.text('TOTAL', 165, yPos);
    
    // Subtle underline for header
    doc.setDrawColor(...borderColor);
    doc.setLineWidth(0.5);
    doc.line(20, yPos + 2, 190, yPos + 2);
    
    yPos += 10;
    
    // Clean table rows
    doc.setTextColor(...textColor);
    
    data.items.forEach((item, index) => {
        if (yPos > 260) {
            doc.addPage();
            // Clean white background for new page
            doc.setFillColor(...backgroundColor);
            doc.rect(0, 0, 210, 297, 'F');
            yPos = 30;
        }
        
        // Clean, minimal rows - no background colors or heavy borders
        doc.setFontSize(10);
        doc.setTextColor(...textColor);
        doc.text(item.description, 20, yPos);
        
        // Amount in slightly lighter color for hierarchy
        doc.setTextColor(...lightTextColor);
        doc.text(formatCurrency(item.amount), 130, yPos);
        
        // Total in darker color for emphasis
        doc.setTextColor(...textColor);
        doc.text(formatCurrency(item.total), 165, yPos);
        
        yPos += 8;
    });
    
    // Minimalistic totals section
    yPos += 15;
    
    // Simple line separator
    doc.setDrawColor(...borderColor);
    doc.setLineWidth(0.5);
    doc.line(130, yPos, 190, yPos);
    
    yPos += 10;
    
    // Clean total - right aligned, no backgrounds
    doc.setFontSize(10);
    doc.setTextColor(...lightTextColor);
    doc.text('TOTAL', 130, yPos);
    
    doc.setFontSize(14);
    doc.setTextColor(...primaryColor);
    doc.text(formatCurrency(data.totals.total), 165, yPos);
    
    // Clean, minimal footer
    yPos += 40;
    
    // Simple separator line
    doc.setDrawColor(...borderColor);
    doc.setLineWidth(0.5);
    doc.line(20, yPos, 190, yPos);
    
    yPos += 15;
    
    // Minimal footer text
    doc.setFontSize(9);
    doc.setTextColor(...lightTextColor);
    doc.text('Thank you for your business.', 20, yPos);
    
    yPos += 8;
    doc.text('Payment terms: Net 30 days', 20, yPos);
    
    // Contact info at bottom
    yPos += 15;
    doc.setFontSize(8);
    doc.setTextColor(...lightColor);
    doc.text('STACKO | stackoindustries@gmail.com | WhatsApp: 9751987380', 20, yPos);
    
    // Save PDF
    const fileName = `STACKO_Bill_${data.billNumber}_${data.customer.name.replace(/\s+/g, '_')}.pdf`;
    doc.save(fileName);
}

// Utility function to reset form
function resetForm() {
    document.getElementById('billForm').reset();
    generateBillNumber();
    setCurrentDate();
    
    // Reset courses to just one row
    const itemsList = document.getElementById('itemsList');
    itemsList.innerHTML = `
        <div class="item-row">
            <input type="text" placeholder="Course Name" class="item-description" required>
            <input type="number" placeholder="Course Amount" class="item-quantity" step="0.01" min="0" required>
            <span class="item-total">$0.00</span>
            <button type="button" class="remove-item" onclick="removeItem(this)">×</button>
        </div>
    `;
    
    // Hide preview and disable download
    document.getElementById('billPreview').style.display = 'none';
    document.getElementById('downloadPDF').disabled = true;
    document.getElementById('downloadExcel').disabled = true;
    
    // Reset totals
    calculateTotals();
}

// Handle logo fallback when image doesn't load
function handleLogoFallback() {
    const headerLogo = document.getElementById('headerLogo');
    const billLogo = document.getElementById('billLogo');
    
    // Set fallback content for header logo
    headerLogo.onerror = function() {
        this.style.display = 'none';
        const fallbackDiv = document.createElement('div');
        fallbackDiv.className = 'logo-fallback header-logo-fallback';
        fallbackDiv.textContent = 'LOGO';
        fallbackDiv.style.cssText = `
            width: 80px; 
            height: 80px; 
            border-radius: 50%; 
            background: white; 
            padding: 10px; 
            box-shadow: 0 4px 15px rgba(0,0,0,0.2); 
            display: flex; 
            align-items: center; 
            justify-content: center; 
            font-weight: bold; 
            color: #667eea; 
            font-size: 16px;
        `;
        this.parentNode.insertBefore(fallbackDiv, this);
    };
    
    // Set fallback content for bill logo
    billLogo.onerror = function() {
        this.style.display = 'none';
        const fallbackDiv = document.createElement('div');
        fallbackDiv.className = 'logo-fallback bill-logo-fallback';
        fallbackDiv.textContent = 'LOGO';
        fallbackDiv.style.cssText = `
            width: 60px; 
            height: 60px; 
            border-radius: 8px; 
            border: 2px solid #667eea; 
            padding: 5px; 
            background: #f7fafc; 
            display: flex; 
            align-items: center; 
            justify-content: center; 
            font-weight: bold; 
            color: #667eea; 
            font-size: 12px;
        `;
        this.parentNode.insertBefore(fallbackDiv, this);
    };
    
    // Trigger error handlers if logo.png doesn't exist
    setTimeout(() => {
        if (headerLogo.naturalWidth === 0 && headerLogo.complete) {
            headerLogo.onerror();
        }
        if (billLogo.naturalWidth === 0 && billLogo.complete) {
            billLogo.onerror();
        }
    }, 100);
}

// Excel Storage and Download Functions
function saveToExcel(data) {
    try {
        // Check if XLSX library is available
        if (typeof XLSX === 'undefined') {
            console.warn('XLSX library not available for auto-save');
            // Still save to localStorage
            localStorage.setItem('lastBill_' + data.billNumber, JSON.stringify(data));
            return;
        }

        // Auto-save to local storage for persistence
        localStorage.setItem('lastBill_' + data.billNumber, JSON.stringify(data));
        console.log('Bill data saved to localStorage:', data.billNumber);
        
    } catch (error) {
        console.error('Error saving bill data:', error);
    }
}

function downloadExcel() {
    try {
        // Check if XLSX library is loaded
        if (typeof XLSX === 'undefined') {
            alert('Excel library not loaded. Please refresh the page and try again.');
            console.error('XLSX library is not available');
            return;
        }

        console.log('Starting Excel download...');
        const data = getFormData();
        
        if (!data || !data.items || data.items.length === 0) {
            alert('No bill data found. Please generate a bill first.');
            return;
        }

        // Create workbook
        const wb = XLSX.utils.book_new();
        console.log('Workbook created');
        
        // Create bill worksheet
        const billData = createExcelBillData(data);
        const ws = XLSX.utils.aoa_to_sheet(billData);
        console.log('Worksheet created');
        
        // Set column widths
        ws['!cols'] = [
            { wch: 25 }, // Column A - Labels
            { wch: 35 }, // Column B - Values  
            { wch: 15 }, // Column C - Amount
            { wch: 15 }  // Column D - Total
        ];
        
        // Add worksheet to workbook
        XLSX.utils.book_append_sheet(wb, ws, 'STACKO_Bill');
        console.log('Main worksheet added');
        
        // Create summary worksheet
        const summaryData = createExcelSummaryData(data);
        const summaryWs = XLSX.utils.aoa_to_sheet(summaryData);
        summaryWs['!cols'] = [{ wch: 20 }, { wch: 25 }];
        XLSX.utils.book_append_sheet(wb, summaryWs, 'Summary');
        console.log('Summary worksheet added');
        
        // Generate filename
        const customerName = data.customer.name ? data.customer.name.replace(/[^a-zA-Z0-9]/g, '_') : 'Customer';
        const fileName = `STACKO_Bill_${data.billNumber}_${customerName}.xlsx`;
        console.log('Downloading file:', fileName);
        
        // Download the file
        XLSX.writeFile(wb, fileName);
        console.log('Excel download completed successfully');
        
        // Show success message
        setTimeout(() => {
            alert('Excel file downloaded successfully!');
        }, 500);
        
    } catch (error) {
        console.error('Error downloading Excel file:', error);
        alert('Error downloading Excel file: ' + error.message);
    }
}

function createExcelBillData(data) {
    const billData = [];
    
    // Header
    billData.push(['STACKO - Professional Billing System', '', '', '']);
    billData.push(['Invoice Details', '', '', '']);
    billData.push(['']); // Empty row
    
    // Bill Information
    billData.push(['Bill Number:', data.billNumber, '', '']);
    billData.push(['Date:', formatDate(data.billDate), '', '']);
    billData.push(['']); // Empty row
    
    // Customer Information
    billData.push(['CUSTOMER DETAILS', '', '', '']);
    billData.push(['Name:', data.customer.name, '', '']);
    if (data.customer.email) billData.push(['Email:', data.customer.email, '', '']);
    if (data.customer.phone) billData.push(['Phone:', data.customer.phone, '', '']);
    if (data.customer.address) billData.push(['Address:', data.customer.address, '', '']);
    billData.push(['']); // Empty row
    
    // Course Details Header
    billData.push(['COURSE DETAILS', '', '', '']);
    billData.push(['Course Name', 'Amount', 'Total', '']);
    
    // Course Items
    data.items.forEach(item => {
        billData.push([
            item.description,
            formatCurrency(item.amount),
            formatCurrency(item.total),
            ''
        ]);
    });
    
    billData.push(['']); // Empty row
    
    // Total
    billData.push(['', '', 'TOTAL:', formatCurrency(data.totals.total)]);
    
    // Footer
    billData.push(['']); // Empty row
    billData.push(['Thank you for your business!', '', '', '']);
    billData.push(['Contact: contact@stacko.com | +1-234-567-8900', '', '', '']);
    billData.push(['WhatsApp: +1-234-567-8900', '', '', '']);
    
    return billData;
}

function createExcelSummaryData(data) {
    const summaryData = [];
    
    summaryData.push(['STACKO Bill Summary', '']);
    summaryData.push(['', '']);
    summaryData.push(['Bill Number:', data.billNumber]);
    summaryData.push(['Customer:', data.customer.name]);
    summaryData.push(['Date:', formatDate(data.billDate)]);
    summaryData.push(['Total Courses:', data.items.length]);
    summaryData.push(['Total Amount:', formatCurrency(data.totals.total)]);
    summaryData.push(['', '']);
    summaryData.push(['Generated on:', new Date().toLocaleString()]);
    
    return summaryData;
}

// Load saved bills (optional feature for viewing history)
function loadSavedBills() {
    const savedBills = [];
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('lastBill_')) {
            try {
                const billData = JSON.parse(localStorage.getItem(key));
                savedBills.push(billData);
            } catch (error) {
                console.error('Error loading saved bill:', error);
            }
        }
    }
    return savedBills;
}

// Export all saved bills to Excel
function exportAllBillsToExcel() {
    try {
        // Check if XLSX library is loaded
        if (typeof XLSX === 'undefined') {
            alert('Excel library not loaded. Please refresh the page and try again.');
            console.error('XLSX library is not available');
            return;
        }

        const savedBills = loadSavedBills();
        if (savedBills.length === 0) {
            alert('No saved bills found. Please generate at least one bill first.');
            return;
        }
        
        console.log('Exporting', savedBills.length, 'bills to Excel...');
        
        const wb = XLSX.utils.book_new();
        
        // Create summary of all bills
        const summaryData = [['STACKO - All Bills Summary', '', '', '']];
        summaryData.push(['Bill Number', 'Customer Name', 'Date', 'Total Amount']);
        
        savedBills.forEach(bill => {
            const customerName = bill.customer && bill.customer.name ? bill.customer.name : 'Unknown Customer';
            const billDate = bill.billDate ? formatDate(bill.billDate) : 'Unknown Date';
            const totalAmount = bill.totals && bill.totals.total ? formatCurrency(bill.totals.total) : '$0.00';
            
            summaryData.push([
                bill.billNumber || 'Unknown',
                customerName,
                billDate,
                totalAmount
            ]);
        });
        
        const summaryWs = XLSX.utils.aoa_to_sheet(summaryData);
        summaryWs['!cols'] = [{ wch: 20 }, { wch: 25 }, { wch: 15 }, { wch: 15 }];
        XLSX.utils.book_append_sheet(wb, summaryWs, 'All Bills Summary');
        
        // Add individual bill worksheets (limit to 10 to prevent large files)
        savedBills.slice(0, 10).forEach((bill, index) => {
            try {
                const billData = createExcelBillData(bill);
                const ws = XLSX.utils.aoa_to_sheet(billData);
                ws['!cols'] = [{ wch: 25 }, { wch: 35 }, { wch: 15 }, { wch: 15 }];
                const sheetName = `Bill_${(bill.billNumber || index).toString().slice(-6)}`;
                XLSX.utils.book_append_sheet(wb, ws, sheetName);
            } catch (billError) {
                console.warn('Error processing bill', index, ':', billError);
            }
        });
        
        // Download
        const fileName = `STACKO_All_Bills_${new Date().toISOString().slice(0, 10)}.xlsx`;
        XLSX.writeFile(wb, fileName);
        
        console.log('All bills exported successfully');
        alert(`Successfully exported ${savedBills.length} bills to Excel!`);
        
    } catch (error) {
        console.error('Error exporting all bills:', error);
        alert('Error exporting bills: ' + error.message);
    }
}

// Test Excel functionality
function testExcelDownload() {
    console.log('Testing Excel download...');
    
    // Check XLSX library
    if (typeof XLSX === 'undefined') {
        console.error('XLSX library not loaded');
        alert('XLSX library not available. Please check your internet connection and refresh the page.');
        return false;
    }
    
    try {
        // Create a simple test workbook
        const wb = XLSX.utils.book_new();
        const testData = [
            ['STACKO Test', 'Status'],
            ['Excel Library', 'Working'],
            ['Download Test', 'Success']
        ];
        const ws = XLSX.utils.aoa_to_sheet(testData);
        XLSX.utils.book_append_sheet(wb, ws, 'Test');
        XLSX.writeFile(wb, 'STACKO_Test.xlsx');
        
        console.log('Test Excel download successful');
        alert('Test Excel download completed successfully!');
        return true;
    } catch (error) {
        console.error('Test Excel download failed:', error);
        alert('Test Excel download failed: ' + error.message);
        return false;
    }
}

// Test Add Course functionality
function testAddCourse() {
    console.log('Testing Add Course functionality...');
    
    try {
        const itemsList = document.getElementById('itemsList');
        const addButton = document.getElementById('addItem');
        
        console.log('itemsList found:', !!itemsList);
        console.log('addButton found:', !!addButton);
        console.log('Current course count:', itemsList ? itemsList.children.length : 0);
        
        if (addButton) {
            addButton.click();
            console.log('Add button clicked programmatically');
            console.log('New course count:', itemsList ? itemsList.children.length : 0);
        }
        
        return true;
    } catch (error) {
        console.error('Test Add Course failed:', error);
        alert('Test Add Course failed: ' + error.message);
        return false;
    }
}

// Add reset functionality (can be called from console or added as button)
window.resetBillForm = resetForm;
window.exportAllBillsToExcel = exportAllBillsToExcel;
window.loadSavedBills = loadSavedBills;
window.testExcelDownload = testExcelDownload;
window.testAddCourse = testAddCourse;