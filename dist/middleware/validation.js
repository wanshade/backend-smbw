"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateNewsInput = exports.validateLoginInput = exports.validateRegisterInput = void 0;
const validateRegisterInput = (req, res, next) => {
    const { email, username, password, fullName } = req.body;
    const errors = [];
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) {
        errors.push('Email is required');
    }
    else if (!emailRegex.test(email)) {
        errors.push('Invalid email format');
    }
    // Username validation
    if (!username) {
        errors.push('Username is required');
    }
    else if (username.length < 3) {
        errors.push('Username must be at least 3 characters long');
    }
    else if (!/^[a-zA-Z0-9_]+$/.test(username)) {
        errors.push('Username can only contain letters, numbers, and underscores');
    }
    // Password validation
    if (!password) {
        errors.push('Password is required');
    }
    else if (password.length < 8) {
        errors.push('Password must be at least 8 characters long');
    }
    else if (!/(?=.*[a-z])/.test(password)) {
        errors.push('Password must contain at least one lowercase letter');
    }
    else if (!/(?=.*[A-Z])/.test(password)) {
        errors.push('Password must contain at least one uppercase letter');
    }
    else if (!/(?=.*\d)/.test(password)) {
        errors.push('Password must contain at least one number');
    }
    // Full name validation
    if (!fullName) {
        errors.push('Full name is required');
    }
    else if (fullName.length < 2) {
        errors.push('Full name must be at least 2 characters long');
    }
    if (errors.length > 0) {
        const response = {
            success: false,
            message: 'Validation failed',
            error: errors.join(', ')
        };
        return res.status(400).json(response);
    }
    next();
};
exports.validateRegisterInput = validateRegisterInput;
const validateLoginInput = (req, res, next) => {
    const { email, password } = req.body;
    const errors = [];
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) {
        errors.push('Email is required');
    }
    else if (!emailRegex.test(email)) {
        errors.push('Invalid email format');
    }
    // Password validation
    if (!password) {
        errors.push('Password is required');
    }
    if (errors.length > 0) {
        const response = {
            success: false,
            message: 'Validation failed',
            error: errors.join(', ')
        };
        return res.status(400).json(response);
    }
    next();
};
exports.validateLoginInput = validateLoginInput;
const validateNewsInput = (req, res, next) => {
    const { title, excerpt, content, category, tags } = req.body;
    const errors = [];
    // Title validation
    if (!title || title.trim().length === 0) {
        errors.push('Title is required');
    }
    else if (title.length > 200) {
        errors.push('Title must be less than 200 characters');
    }
    // Excerpt validation
    if (!excerpt || excerpt.trim().length === 0) {
        errors.push('Excerpt is required');
    }
    else if (excerpt.length > 500) {
        errors.push('Excerpt must be less than 500 characters');
    }
    // Content validation
    if (!content || content.trim().length === 0) {
        errors.push('Content is required');
    }
    // Category validation
    if (!category || category.trim().length === 0) {
        errors.push('Category is required');
    }
    // Tags validation
    if (!tags || !Array.isArray(tags)) {
        errors.push('Tags must be an array');
    }
    else if (tags.length === 0) {
        errors.push('At least one tag is required');
    }
    else if (tags.some((tag) => !tag || tag.trim().length === 0)) {
        errors.push('All tags must be non-empty strings');
    }
    if (errors.length > 0) {
        const response = {
            success: false,
            message: 'Validation failed',
            error: errors.join(', ')
        };
        return res.status(400).json(response);
    }
    next();
};
exports.validateNewsInput = validateNewsInput;
//# sourceMappingURL=validation.js.map