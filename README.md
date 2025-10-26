# STACKO Bill Website

A professional billing system for STACKO with logo integration.

## 🎨 Logo Customization

### How to Replace the Logo

1. **Replace the logo file**: Replace `logo.svg` with your own logo file
   - Supported formats: SVG, PNG, JPG, GIF
   - Recommended size: 200x200 pixels for best quality
   - For PNG/JPG: Use transparent background for best results

2. **Update the logo path**: If using a different filename, update these lines in `index.html`:
   ```html
   <img src="your-logo.png" alt="STACKO Logo" class="header-logo" id="headerLogo">
   <img src="your-logo.png" alt="STACKO Logo" class="bill-logo" id="billLogo">
   ```

3. **Logo specifications**:
   - **Header Logo**: Displays at 80x80 pixels with rounded border
   - **Bill Logo**: Displays at 60x60 pixels with square border
   - **Fallback**: If logo fails to load, shows "LOGO" placeholder

### Logo Design Tips

- Use a square aspect ratio (1:1) for best results
- Ensure good contrast for visibility
- Keep design simple for small sizes
- Consider SVG format for scalability

## 📁 Files Structure

```
STACKO/
├── index.html          # Main application page
├── style.css          # Styling and layout
├── script.js          # Functionality and PDF generation
├── logo.svg          # Company logo (replace with yours)
└── README.md         # This documentation
```

## 🚀 Usage

1. Open `index.html` in a web browser
2. Fill in customer and course details
3. Generate bill with logo
4. Download professional PDF invoice

## 🎯 Features

- Professional logo integration
- Responsive design
- Course-based billing
- PDF generation with logo
- Auto-calculations
- Form validation

## 💡 Logo Fallback

If the logo file is missing or fails to load:
- Header shows "LOGO" placeholder in circular design
- Bill preview shows "LOGO" placeholder in square design
- Website remains fully functional

---

**STACKO** - Professional Billing System