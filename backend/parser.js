const pdfParse = require('pdf-parse');

/**
 * Clean up text extracted from PDF
 */
function cleanText(text) {
  if (!text) return '';
  return text
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * Escapes characters for regex search
 */
function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Core Technical Skills list for match checks
 */
const TECHNICAL_SKILLS = [
  // Languages
  'JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'C#', 'Ruby', 'Go', 'Rust', 'PHP', 'Swift', 'Kotlin', 'SQL', 'NoSQL', 'HTML', 'CSS', 'Sass', 'Shell', 'Bash',
  // Frontend
  'React', 'Next.js', 'Vue', 'Angular', 'Svelte', 'Solid.js', 'TailwindCSS', 'Bootstrap', 'Material UI', 'Redux', 'Zustand', 'Webpack', 'Vite',
  // Backend & Frameworks
  'Node.js', 'Express', 'NestJS', 'Django', 'Flask', 'Spring Boot', 'Ruby on Rails', 'Laravel', 'FastAPI', 'ASP.NET', 'GraphQL', 'REST API',
  // Databases
  'MongoDB', 'PostgreSQL', 'MySQL', 'SQLite', 'Redis', 'Firebase', 'Cassandra', 'Elasticsearch', 'DynamoDB',
  // Cloud & DevOps
  'AWS', 'Azure', 'GCP', 'Google Cloud', 'Docker', 'Kubernetes', 'CI/CD', 'GitHub Actions', 'Jenkins', 'Terraform', 'Serverless', 'Vercel', 'Netlify',
  // Concepts & Others
  'Git', 'Linux', 'Unit Testing', 'Jest', 'Mocha', 'Cypress', 'Agile', 'Scrum', 'OOP', 'Data Structures', 'Algorithms', 'Machine Learning', 'Deep Learning', 'NLP'
];

/**
 * Heuristic Resume Parser using Regex and text structures
 */
function parseHeuristically(rawText) {
  const cleaned = cleanText(rawText);
  const lines = cleaned.split('\n').map(line => line.trim()).filter(line => line.length > 0);

  const parsed = {
    name: '',
    email: '',
    phone: '',
    links: {
      linkedin: '',
      github: '',
      portfolio: ''
    },
    summary: '',
    skills: [],
    education: [],
    experience: [],
    projects: []
  };

  // --- 1. EXTRACT CONTACT INFO ---
  // Email
  const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/i;
  const emailMatch = cleaned.match(emailRegex);
  if (emailMatch) {
    parsed.email = emailMatch[0];
  }

  // Phone: matches +1-555-123-4567, +91 9876543210, etc.
  const phoneRegex = /(?:\+?\d{1,4}[-.\s]?)?\(?\d{2,4}\)?[-.\s]?\d{3,4}[-.\s]?\d{3,4}/;
  const phoneMatches = cleaned.match(new RegExp(phoneRegex.source, 'g'));
  if (phoneMatches) {
    // Validate that match contains enough digits (e.g., at least 7 digits)
    const validPhone = phoneMatches.find(ph => ph.replace(/\D/g, '').length >= 7);
    if (validPhone) {
      parsed.phone = validPhone.trim();
    }
  }

  // Links
  const linkedinRegex = /https?:\/\/(?:www\.)?linkedin\.com\/in\/[a-zA-Z0-9_.-]+/i;
  const githubRegex = /https?:\/\/(?:www\.)?github\.com\/[a-zA-Z0-9_.-]+/i;
  const generalUrlRegex = /https?:\/\/[a-zA-Z0-9_.-]+\.[a-zA-Z]{2,}(?:\/[a-zA-Z0-9_.-]*)*\/??/i;

  const liMatch = cleaned.match(linkedinRegex);
  if (liMatch) parsed.links.linkedin = liMatch[0];

  const ghMatch = cleaned.match(githubRegex);
  if (ghMatch) parsed.links.github = ghMatch[0];

  // Look for portfolio url (not github or linkedin)
  const allUrls = cleaned.match(new RegExp(generalUrlRegex.source, 'gi')) || [];
  const portfolioUrl = allUrls.find(url => !url.includes('linkedin.com') && !url.includes('github.com'));
  if (portfolioUrl) {
    parsed.links.portfolio = portfolioUrl;
  }

  // --- 2. EXTRACT NAME ---
  // Name is typically on the very first few lines, capitalized, and doesn't contain email, phone, links, or section headings
  const skipKeywords = ['resume', 'curriculum', 'vitae', 'cv', 'page', 'email', 'phone', 'contact', 'address', 'portfolio', 'github', 'linkedin', 'http'];
  for (let i = 0; i < Math.min(5, lines.length); i++) {
    const line = lines[i];
    const lower = line.toLowerCase();
    
    // Check if line contains digits or email or URLs
    if (/\d/.test(line) || lower.includes('@') || lower.includes('http') || lower.includes('www.')) {
      continue;
    }
    // Check if line contains skip keywords
    if (skipKeywords.some(kw => lower.includes(kw))) {
      continue;
    }
    
    // The line should be 2 to 4 capitalized words
    const words = line.split(/\s+/);
    if (words.length >= 2 && words.length <= 4) {
      // Validate that they start with uppercase letters
      const isCapitalized = words.every(w => {
        const char = w.charAt(0);
        return char === char.toUpperCase() && /[A-Z]/.test(char);
      });
      if (isCapitalized) {
        parsed.name = line;
        break;
      }
    }
  }

  // Fallback name if none found: first non-empty line that isn't a heading
  if (!parsed.name && lines.length > 0) {
    parsed.name = lines[0];
  }

  // --- 3. SEGMENT SECTIONS AND EXTRACT ---
  const sectionHeaders = {
    summary: ['summary', 'profile', 'professional summary', 'career objective', 'objective', 'about me'],
    skills: ['skills', 'technical skills', 'key skills', 'core competencies', 'technologies', 'expertise'],
    experience: ['experience', 'work experience', 'employment history', 'work history', 'professional experience', 'career history'],
    education: ['education', 'academic history', 'academic background', 'education background', 'degrees'],
    projects: ['projects', 'personal projects', 'key projects', 'academic projects', 'experience highlights']
  };

  const sections = {
    summary: [],
    skills: [],
    experience: [],
    education: [],
    projects: []
  };

  let activeSection = null;

  lines.forEach(line => {
    const lowerLine = line.toLowerCase().trim();
    
    // Check if this line is a section header
    let matchedHeader = null;
    for (const [key, headers] of Object.entries(sectionHeaders)) {
      if (headers.some(h => lowerLine === h || lowerLine === h + ':' || lowerLine === 'key ' + h || lowerLine === 'my ' + h)) {
        matchedHeader = key;
        break;
      }
    }

    if (matchedHeader) {
      activeSection = matchedHeader;
    } else if (activeSection) {
      sections[activeSection].push(line);
    } else {
      // Before any section starts, check if it fits in summary
      if (parsed.name && line !== parsed.name && !line.includes(parsed.email) && !line.includes(parsed.phone)) {
        // Collect un-sectioned top content into summary candidate
        sections.summary.push(line);
      }
    }
  });

  // Parse Summary Section
  if (sections.summary.length > 0) {
    parsed.summary = sections.summary.slice(0, 5).join(' ');
  }

  // Parse Skills Section
  // A: Match predefined skills list in the entire document
  TECHNICAL_SKILLS.forEach(skill => {
    // Build regex that looks for skill with word boundary or boundary equivalent for special characters (like C++)
    const escaped = escapeRegExp(skill);
    let regexStr = `\\b${escaped}\\b`;
    if (/[+#]/.test(skill)) {
      // If contains special characters like C++, search without word boundaries next to them
      regexStr = `(?:^|[^a-zA-Z0-9+#.-])${escaped}(?:$|[^a-zA-Z0-9+#.-])`;
    }
    const regex = new RegExp(regexStr, 'i');
    if (regex.test(cleaned)) {
      parsed.skills.push(skill);
    }
  });

  // B: Also extract explicit items listed in the Skills section
  sections.skills.forEach(line => {
    // Split by commas, bullet points, pipes, or semicolons
    const items = line.split(/[,|•·;]|\s{2,}/).map(item => item.trim()).filter(item => item.length > 0 && item.length < 35);
    items.forEach(item => {
      // Capitalize first letter of each item
      const formatted = item.charAt(0).toUpperCase() + item.slice(1);
      if (!parsed.skills.some(s => s.toLowerCase() === formatted.toLowerCase())) {
        parsed.skills.push(formatted);
      }
    });
  });

  // Limit skills list size to a reasonable amount, keep it neat
  parsed.skills = Array.from(new Set(parsed.skills));

  // Parse Education Section
  let currentEdu = null;
  sections.education.forEach(line => {
    const degreeKeywords = ['bachelor', 'master', 'degree', 'diploma', 'associate', 'doctor', 'b.s', 'm.s', 'ph.d', 'b.tech', 'm.tech', 'bca', 'mca', 'b.e', 'bba', 'mba', 'bsc', 'msc', 'high school'];
    const instKeywords = ['university', 'college', 'school', 'institute', 'academy', 'polytechnic'];
    const lowerLine = line.toLowerCase();

    // Check if line represents degree
    const isDegree = degreeKeywords.some(kw => lowerLine.includes(kw));
    // Check if line represents school
    const isSchool = instKeywords.some(kw => lowerLine.includes(kw));
    // Check if line contains a year or date range (e.g. 2018, 2018-2022)
    const dateMatch = line.match(/\b(19|20)\d{2}\b/g);

    if (isDegree || isSchool || dateMatch) {
      // If we already have a current education item and we find another major clue, save and start new
      if (currentEdu && (isSchool && currentEdu.institution || isDegree && currentEdu.degree)) {
        parsed.education.push(currentEdu);
        currentEdu = null;
      }

      if (!currentEdu) {
        currentEdu = { degree: '', institution: '', duration: '' };
      }

      if (isDegree && !currentEdu.degree) {
        currentEdu.degree = line;
      } else if (isSchool && !currentEdu.institution) {
        currentEdu.institution = line;
      } else if (dateMatch && !currentEdu.duration) {
        // Try to extract date range
        const rangeMatch = line.match(/\b(?:19|20)\d{2}\s*[-–—]\s*(?:(?:19|20)\d{2}|present|current)\b/i);
        currentEdu.duration = rangeMatch ? rangeMatch[0] : (dateMatch[0] + (dateMatch[1] ? ` - ${dateMatch[1]}` : ''));
      } else {
        // Append extra info
        if (currentEdu.degree) currentEdu.degree += `, ${line}`;
        else currentEdu.degree = line;
      }
    }
  });
  if (currentEdu) parsed.education.push(currentEdu);

  // If education list is empty, make a fallback from lines
  if (parsed.education.length === 0 && sections.education.length > 0) {
    parsed.education.push({
      degree: sections.education[0],
      institution: sections.education[1] || 'Institiute / University',
      duration: sections.education[2] || ''
    });
  }

  // Clean up education entries
  parsed.education = parsed.education.map(edu => {
    // If degree is too long, clean it up
    if (edu.degree.length > 100) edu.degree = edu.degree.substring(0, 97) + '...';
    if (edu.institution.length > 100) edu.institution = edu.institution.substring(0, 97) + '...';
    // If no institution, check if degree contains institution
    if (!edu.institution) {
      const parts = edu.degree.split(/\bat\b|\bfrom\b/i);
      if (parts.length > 1) {
        edu.degree = parts[0].trim();
        edu.institution = parts[1].trim();
      } else {
        edu.institution = 'Listed Institution';
      }
    }
    return edu;
  });

  // Parse Experience Section
  let currentExp = null;
  sections.experience.forEach(line => {
    const dateMatch = line.match(/\b(?:19|20)\d{2}\s*[-–—]\s*(?:(?:19|20)\d{2}|present|current)\b/i) || line.match(/\b(19|20)\d{2}\b/g);
    const companyKeywords = ['inc', 'ltd', 'corp', 'solutions', 'technologies', 'corporation', 'limited', 'services', 'systems', 'consulting', 'software'];
    const lowerLine = line.toLowerCase();
    
    const isCompany = companyKeywords.some(kw => lowerLine.includes(kw)) || (line.includes('|') && line.split('|').length > 1);
    
    // Check if new experience starts
    if (dateMatch && (isCompany || !currentExp)) {
      if (currentExp) {
        parsed.experience.push(currentExp);
      }
      currentExp = {
        role: line.split(/[-–—|]/)[0].trim(),
        company: isCompany ? line : 'Company Info',
        duration: dateMatch[0],
        description: ''
      };
    } else if (currentExp) {
      // Add bullet points to description
      if (line.startsWith('•') || line.startsWith('-') || line.startsWith('*')) {
        currentExp.description += (currentExp.description ? '\n' : '') + line;
      } else {
        if (!currentExp.description) {
          currentExp.description = line;
        } else {
          currentExp.description += ' ' + line;
        }
      }
    }
  });
  if (currentExp) parsed.experience.push(currentExp);

  // If no structured experience but text exists, do basic partition
  if (parsed.experience.length === 0 && sections.experience.length > 0) {
    parsed.experience.push({
      role: sections.experience[0] || 'Professional Role',
      company: sections.experience[1] || 'Company Name',
      duration: 'Timeline',
      description: sections.experience.slice(2).join('\n')
    });
  }

  // Parse Projects Section
  let currentProj = null;
  sections.projects.forEach(line => {
    // If it's a short capitalized line, it might be a project title
    const words = line.split(/\s+/);
    const looksLikeTitle = words.length <= 5 && !line.startsWith('-') && !line.startsWith('•') && !line.startsWith('*') && /[A-Z]/.test(line[0]);
    
    if (looksLikeTitle) {
      if (currentProj) {
        parsed.projects.push(currentProj);
      }
      currentProj = {
        title: line,
        description: '',
        technologies: []
      };
    } else if (currentProj) {
      // Extract tech stack in line
      TECHNICAL_SKILLS.forEach(skill => {
        const regex = new RegExp(`\\b${escapeRegExp(skill)}\\b`, 'i');
        if (regex.test(line) && !currentProj.technologies.includes(skill)) {
          currentProj.technologies.push(skill);
        }
      });

      if (line.startsWith('•') || line.startsWith('-') || line.startsWith('*')) {
        currentProj.description += (currentProj.description ? '\n' : '') + line;
      } else {
        if (!currentProj.description) {
          currentProj.description = line;
        } else {
          currentProj.description += ' ' + line;
        }
      }
    }
  });
  if (currentProj) parsed.projects.push(currentProj);

  // If no projects found but we have text, add fallback
  if (parsed.projects.length === 0 && sections.projects.length > 0) {
    parsed.projects.push({
      title: sections.projects[0] || 'Project Title',
      description: sections.projects.slice(1).join('\n'),
      technologies: []
    });
  }

  return parsed;
}

/**
 * Main parse endpoint function
 */
async function parseResume(fileBuffer) {
  // 1. Extract text from PDF
  const data = await pdfParse(fileBuffer);
  const rawText = data.text;

  // 2. Parse text heuristically
  const parsedData = parseHeuristically(rawText);

  return {
    success: true,
    method: 'heuristic',
    data: parsedData,
    rawText: rawText
  };
}

module.exports = {
  parseResume,
  parseHeuristically
};
