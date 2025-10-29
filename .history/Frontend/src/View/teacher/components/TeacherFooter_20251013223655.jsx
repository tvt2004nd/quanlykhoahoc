/* TeacherFooter.css */
:root {
  --footer-bg: #333333;
  --footer-text: #cccccc;
  --footer-link: #ffffff;
  --footer-link-hover: var(--accent);
  --brand-color-footer: var(--accent);
}

.teacher-footer {
  background-color: var(--footer-bg);
  color: var(--footer-text);
  padding: 20px 30px; /* Adjusted padding */
  text-align: center;
  font-size: 0.9rem;
  border-top: 1px solid #444444;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.1);
  /* Removed fixed positioning */
  margin-top: auto; /* Pushes footer to the bottom if content is short */
  width: 100%;
  box-sizing: border-box;
  z-index: 999;

  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.teacher-footer p {
  margin: 2px 0;
  line-height: 1.4;
}

.teacher-footer .brand {
  font-weight: 700;
  color: var(--brand-color-footer);
  letter-spacing: 0.5px;
}

.teacher-footer a {
  color: var(--footer-link);
  text-decoration: none;
  transition: color 0.3s ease, text-decoration 0.3s ease;
}

.teacher-footer a:hover {
  color: var(--footer-link-hover);
  text-decoration: underline;
}

/* Responsive adjustments for footer */
@media (max-width: 900px) {
  .teacher-footer {
    padding: 15px 25px;
  }
  .teacher-footer p {
    font-size: 0.88rem;
  }
}

@media (max-width: 768px) {
  .teacher-footer {
    padding: 10px 15px;
  }
  .teacher-footer p {
    font-size: 0.8rem;
  }
}