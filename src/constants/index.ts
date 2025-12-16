// Application constants

// Job roles for dropdown
export const JOB_ROLES = [
    { value: 'frontend-developer', label: 'Frontend Developer' },
    { value: 'backend-developer', label: 'Backend Developer' },
    { value: 'fullstack-developer', label: 'Full Stack Developer' },
    { value: 'mobile-developer', label: 'Mobile Developer' },
    { value: 'devops-engineer', label: 'DevOps Engineer' },
    { value: 'data-scientist', label: 'Data Scientist' },
    { value: 'data-analyst', label: 'Data Analyst' },
    { value: 'ml-engineer', label: 'ML Engineer' },
    { value: 'product-manager', label: 'Product Manager' },
    { value: 'ui-ux-designer', label: 'UI/UX Designer' },
    { value: 'qa-engineer', label: 'QA Engineer' },
    { value: 'cloud-architect', label: 'Cloud Architect' },
    { value: 'security-engineer', label: 'Security Engineer' },
    { value: 'database-admin', label: 'Database Administrator' },
    { value: 'system-admin', label: 'System Administrator' },
    { value: 'technical-writer', label: 'Technical Writer' },
    { value: 'hr-manager', label: 'HR Manager' },
    { value: 'marketing-manager', label: 'Marketing Manager' },
    { value: 'sales-executive', label: 'Sales Executive' },
    { value: 'business-analyst', label: 'Business Analyst' },
    { value: 'other', label: 'Other' },
] as const;

// Experience levels with descriptions for AI
export const EXPERIENCE_LEVELS = [
    {
        value: 'intern',
        label: 'Intern',
        description: 'Entry-level, learning basics, simple questions about fundamentals',
        aiPrompt: 'Ask basic, beginner-friendly questions. Focus on fundamental concepts, willingness to learn, and basic problem-solving. Keep questions simple and educational.'
    },
    {
        value: 'junior',
        label: 'Junior (0-2 years)',
        description: 'Early career, growing skills',
        aiPrompt: 'Ask questions suitable for someone with 0-2 years experience. Test basic to intermediate knowledge, coding fundamentals, and eagerness to grow.'
    },
    {
        value: 'mid',
        label: 'Mid-Level (2-5 years)',
        description: 'Experienced professional',
        aiPrompt: 'Ask intermediate to advanced questions. Test practical experience, project ownership, problem-solving in real scenarios, and technical depth.'
    },
    {
        value: 'senior',
        label: 'Senior (5+ years)',
        description: 'Expert level, leadership',
        aiPrompt: 'Ask advanced, in-depth questions. Test system design, architecture decisions, leadership, mentorship, complex problem-solving, and strategic thinking.'
    },
    {
        value: 'lead',
        label: 'Tech Lead / Manager',
        description: 'Leadership and management',
        aiPrompt: 'Ask questions about team leadership, architecture decisions, stakeholder management, technical strategy, and scaling teams/systems.'
    },
] as const;

// Focus areas for interviews
export const FOCUS_AREAS = [
    'Technical Skills',
    'Problem Solving',
    'Communication',
    'Leadership',
    'Teamwork',
    'Project Management',
    'System Design',
    'Data Structures',
    'Algorithms',
    'Behavioral',
    'Cultural Fit',
] as const;

// Suspicious applications to detect
export const SUSPICIOUS_APPS = [
    'ChatGPT',
    'Claude',
    'Gemini',
    'Copilot',
    'VS Code',
    'Visual Studio',
    'Stack Overflow',
    'Google Search',
    'WhatsApp',
    'Telegram',
    'Discord',
    'TeamViewer',
    'AnyDesk',
    'VirtualBox',
    'VMware',
] as const;

// Violation severity colors
export const SEVERITY_COLORS = {
    low: 'text-yellow-600 bg-yellow-50',
    medium: 'text-orange-600 bg-orange-50',
    high: 'text-red-600 bg-red-50',
} as const;

// Score thresholds
export const SCORE_THRESHOLDS = {
    excellent: 80,
    good: 60,
    average: 40,
} as const;

// API endpoints
export const API_ENDPOINTS = {
    groq: 'https://api.groq.com/openai/v1/chat/completions',
} as const;

// Groq model
export const GROQ_MODEL = 'llama-3.3-70b-versatile';
