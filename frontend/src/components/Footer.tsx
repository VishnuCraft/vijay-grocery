const Footer = () => {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-content">
          <div className="footer-section">
            <h3 className="logo">Vijay <span>Grocery</span></h3>
            <p>Your one-stop shop for fresh and organic groceries delivered to your doorstep.</p>
          </div>
          <div className="footer-section">
            <h4>Quick Links</h4>
            <ul>
              <li><a href="/">Home</a></li>
              <li><a href="/cart">Cart</a></li>
              <li><a href="/dashboard">My Account</a></li>
            </ul>
          </div>
          <div className="footer-section">
            <h4>Contact Us</h4>
            <p>Email: support@vijaygrocery.com</p>
            <p>Phone: +91 98765 43210</p>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} Vijay Grocery. All rights reserved.</p>
        </div>
      </div>

      <style jsx>{`
        .footer {
          background: #2c3e50;
          color: white;
          padding: 4rem 0 2rem;
          margin-top: 5rem;
        }
        .footer-content {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 3rem;
          margin-bottom: 3rem;
        }
        .footer-section h4 {
          margin-bottom: 1.5rem;
          color: var(--secondary);
        }
        .footer-section ul li {
          margin-bottom: 0.8rem;
        }
        .footer-section ul li a:hover {
          color: var(--secondary);
        }
        .logo { color: white; margin-bottom: 1rem; }
        .logo span { color: var(--secondary); }
        .footer-bottom {
          border-top: 1px solid #3e4f5f;
          padding-top: 2rem;
          text-align: center;
          font-size: 0.9rem;
          color: #bdc3c7;
        }
      `}</style>
    </footer>
  );
};

export default Footer;
