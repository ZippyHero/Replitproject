export interface JobDetail {
  title: string;
  genre: string;
  description: string;
  roles: string[];
  averageSalary: string;
  growthRate: string;
  skills: string[];
  education: string;
  dailyTasks: string[];
  jobMarketTrends: string;
  careerPath: string[];
  workEnvironment: string;
  challenges: string[];
  rewards: string[];
}

export const jobDatabase: Record<string, JobDetail> = {
  // Traditional & Fine Arts
  "Portrait Painter": {
    title: "Portrait Painter",
    genre: "Traditional & Fine Arts",
    description: "Create personalized portraits using traditional painting techniques, capturing the essence and personality of subjects through careful observation and artistic interpretation.",
    roles: ["Commission Portrait Artist ($30-80K)", "Studio Portrait Painter ($35-90K)", "Event Portrait Artist ($40-100K)", "Pet Portrait Specialist ($25-70K)"],
    averageSalary: "$25K - $100K",
    growthRate: "Steady",
    skills: ["Oil Painting", "Acrylic Painting", "Color Mixing", "Anatomy", "Facial Structure", "Client Relations"],
    education: "Fine Arts degree or extensive portrait training",
    dailyTasks: ["Client consultations", "Portrait sketching", "Paint mixing", "Detailed painting work", "Client revisions"],
    jobMarketTrends: "Growing demand for personalized art in digital age. Social media marketing has opened new client channels.",
    careerPath: ["Art Student", "Assistant Artist", "Independent Portrait Artist", "Master Portrait Artist", "Studio Owner"],
    workEnvironment: "Private studios, client homes, outdoor locations, art galleries",
    challenges: ["Capturing likeness accurately", "Managing client expectations", "Irregular income", "Physical strain from detailed work"],
    rewards: ["Creating meaningful keepsakes", "Working with diverse clients", "Artistic fulfillment", "Flexible schedule"]
  },

  "Landscape Painter": {
    title: "Landscape Painter",
    genre: "Traditional & Fine Arts",
    description: "Capture the beauty of natural environments through plein air and studio painting, creating works that showcase the changing moods and seasons of landscapes.",
    roles: ["Plein Air Artist ($25-70K)", "Studio Landscape Painter ($30-85K)", "Conservation Artist ($35-90K)", "Landscape Commission Artist ($40-95K)"],
    averageSalary: "$25K - $95K",
    growthRate: "Steady",
    skills: ["Plein Air Painting", "Color Theory", "Weather Observation", "Composition", "Light Study", "Environmental Awareness"],
    education: "Fine Arts training or extensive outdoor painting experience",
    dailyTasks: ["Scouting locations", "Weather planning", "Outdoor painting sessions", "Studio work", "Artwork preparation"],
    jobMarketTrends: "Eco-tourism and environmental awareness driving demand. Online sales platforms expanding market reach.",
    careerPath: ["Student Artist", "Weekend Painter", "Semi-Professional Artist", "Professional Landscape Artist", "Gallery Represented Artist"],
    workEnvironment: "Outdoor locations, art studios, galleries, art fairs, workshops",
    challenges: ["Weather dependency", "Equipment transport", "Seasonal work patterns", "Market competition"],
    rewards: ["Connection with nature", "Travel opportunities", "Peaceful work environment", "Environmental advocacy through art"]
  },

  // Digital Art & Design
  "UI/UX Designer": {
    title: "UI/UX Designer",
    genre: "Digital Art & Design",
    description: "Design intuitive and aesthetically pleasing digital interfaces, focusing on user experience research, wireframing, prototyping, and creating seamless interactions across web and mobile platforms.",
    roles: ["UI Designer ($55-120K)", "UX Designer ($60-140K)", "Product Designer ($70-160K)", "UX Researcher ($65-145K)", "Interaction Designer ($60-135K)", "Design Lead ($90-180K)"],
    averageSalary: "$55K - $180K",
    growthRate: "Very High",
    skills: ["Figma", "Adobe XD", "Sketch", "User Research", "Wireframing", "Prototyping", "Design Systems", "HTML/CSS"],
    education: "Design degree, UX bootcamp, or strong portfolio with case studies",
    dailyTasks: ["User research and interviews", "Creating wireframes and prototypes", "Design system maintenance", "Collaborating with developers", "Usability testing"],
    jobMarketTrends: "Extremely high demand as companies prioritize digital experiences. Remote work opportunities abundant. AI tools enhancing but not replacing design work.",
    careerPath: ["Junior Designer", "Mid-level Designer", "Senior Designer", "Design Lead", "Design Director", "VP of Design"],
    workEnvironment: "Tech companies, design agencies, startups, remote work, collaborative office spaces",
    challenges: ["Keeping up with design trends", "Balancing user needs with business goals", "Cross-functional collaboration", "Rapid technology changes"],
    rewards: ["High salary potential", "Creative problem solving", "Direct impact on user experience", "Strong job security", "Innovation opportunities"]
  },

  "Digital Painter": {
    title: "Digital Painter",
    genre: "Digital Art & Design", 
    description: "Create stunning digital artwork using advanced painting software and tablets, producing illustrations for entertainment, advertising, and fine art markets.",
    roles: ["Concept Artist ($60-140K)", "Digital Illustrator ($45-95K)", "Matte Painter ($70-140K)", "Character Designer ($50-120K)", "Environment Artist ($60-135K)"],
    averageSalary: "$45K - $140K",
    growthRate: "High",
    skills: ["Photoshop", "Procreate", "Corel Painter", "Digital Drawing Tablets", "Color Theory", "Composition", "Lighting"],
    education: "Art degree or strong digital portfolio",
    dailyTasks: ["Concept development", "Digital painting", "Client revisions", "File preparation", "Style development"],
    jobMarketTrends: "Growing demand in gaming, film, and digital media. NFT market creating new opportunities. Streaming and social media expanding audience reach.",
    careerPath: ["Student Artist", "Junior Digital Artist", "Professional Digital Painter", "Senior Concept Artist", "Art Director"],
    workEnvironment: "Game studios, film studios, advertising agencies, freelance home offices, co-working spaces",
    challenges: ["Eye strain from screen time", "Technology updates", "Client deadline pressure", "Market saturation"],
    rewards: ["Cutting-edge technology use", "Diverse project types", "Global client base", "Instant iteration capability"]
  },

  // Music & Audio Production
  "Music Producer": {
    title: "Music Producer",
    genre: "Music & Audio Production",
    description: "Oversee and guide the recording process, working with artists to create, arrange, and polish musical recordings from conception to final master.",
    roles: ["Independent Producer ($25-200K)", "Label Producer ($50-180K)", "Beat Maker ($20-150K)", "Executive Producer ($80-300K)", "Mixing Engineer ($40-120K)"],
    averageSalary: "$25K - $300K",
    growthRate: "Growing",
    skills: ["Pro Tools", "Logic Pro", "Ableton Live", "Music Theory", "Mixing", "Mastering", "Artist Relations", "Business Management"],
    education: "Music degree, audio engineering certificate, or extensive experience",
    dailyTasks: ["Artist meetings", "Recording sessions", "Mixing and editing", "Creative direction", "Business negotiations"],
    jobMarketTrends: "Streaming platforms creating more opportunities. Home studios enabling independent production. Sync licensing for media expanding revenue streams.",
    careerPath: ["Studio Assistant", "Assistant Producer", "Independent Producer", "Established Producer", "Executive Producer"],
    workEnvironment: "Recording studios, home studios, artist rehearsal spaces, live venues",
    challenges: ["Irregular income", "Long hours", "High competition", "Technology costs", "Industry networking demands"],
    rewards: ["Creative collaboration", "Musical legacy building", "Potential for high earnings", "Industry recognition", "Diverse project types"]
  },

  // Add more jobs from all categories...
  "Graphic Designer": {
    title: "Graphic Designer", 
    genre: "Digital Art & Design",
    description: "Create visual communications and brand identities for print and digital media, combining typography, imagery, and layout design to convey messages effectively.",
    roles: ["Brand Designer ($45-105K)", "Print Designer ($37-85K)", "Digital Designer ($40-95K)", "Packaging Designer ($45-100K)", "Marketing Designer ($42-98K)"],
    averageSalary: "$37K - $105K",
    growthRate: "Moderate",
    skills: ["Adobe Creative Suite", "Typography", "Branding", "Layout Design", "Print Production", "Digital Design"],
    education: "Graphic Design degree or strong portfolio",
    dailyTasks: ["Client consultations", "Concept development", "Design creation", "File preparation", "Brand guideline development"],
    jobMarketTrends: "Digital transformation increasing demand. Small business growth creating opportunities. AI tools changing workflow but not replacing creativity.",
    careerPath: ["Junior Designer", "Mid-level Designer", "Senior Designer", "Design Lead", "Creative Director"],
    workEnvironment: "Design agencies, in-house corporate teams, freelance, marketing departments",
    challenges: ["Client feedback management", "Tight deadlines", "Staying current with trends", "Technology updates"],
    rewards: ["Creative expression", "Brand impact", "Diverse projects", "Visual problem solving"]
  },

  "Tattoo Artist": {
    title: "Tattoo Artist",
    genre: "Applied & Commercial Arts",
    description: "Create permanent body art through tattooing, working closely with clients to design and execute custom artwork that becomes part of their personal identity.",
    roles: ["Apprentice Tattoo Artist ($25-45K)", "Professional Tattoo Artist ($40-100K)", "Shop Owner ($60-150K)", "Specialty Artist ($50-120K)"],
    averageSalary: "$30K - $150K",
    growthRate: "Growing",
    skills: ["Drawing", "Needle Techniques", "Sterilization", "Client Consultation", "Custom Design", "Color Theory", "Anatomy"],
    education: "Apprenticeship program and health certifications",
    dailyTasks: ["Client consultations", "Custom design creation", "Tattooing sessions", "Equipment sterilization", "Aftercare instruction"],
    jobMarketTrends: "Mainstream acceptance increasing demand. Social media showcasing work to wider audiences. Specialty styles commanding premium prices.",
    careerPath: ["Art Student", "Tattoo Apprentice", "Junior Artist", "Professional Artist", "Shop Owner", "Celebrity Artist"],
    workEnvironment: "Tattoo shops, conventions, private studios, mobile services",
    challenges: ["Health regulations compliance", "Physical demands", "Difficult clients", "Bloodborne pathogen risks"],
    rewards: ["Artistic permanence", "Client relationships", "Creative freedom", "Cultural impact", "High earning potential"]
  },

  "Video Game Artist": {
    title: "Video Game Artist",
    genre: "Game Development Arts",
    description: "Create visual assets for video games including characters, environments, props, and user interfaces that bring virtual worlds to life.",
    roles: ["2D Game Artist ($50-110K)", "3D Game Artist ($55-130K)", "Environment Artist ($60-140K)", "Character Artist ($60-150K)", "Technical Artist ($70-160K)"],
    averageSalary: "$50K - $160K",
    growthRate: "Very High", 
    skills: ["Maya", "3ds Max", "Substance Suite", "Unity", "Unreal Engine", "ZBrush", "Photoshop", "Game Pipeline"],
    education: "Game development degree or strong game art portfolio",
    dailyTasks: ["Asset creation", "Texture painting", "Model optimization", "Team collaboration", "Engine integration"],
    jobMarketTrends: "Gaming industry explosive growth. Mobile gaming creating new opportunities. VR/AR expanding possibilities. Indie game development accessible.",
    careerPath: ["Game Art Student", "Junior Game Artist", "Mid-level Artist", "Senior Artist", "Lead Artist", "Art Director"],
    workEnvironment: "Game studios, independent developers, remote teams, tech companies",
    challenges: ["Crunch time pressures", "Technical constraints", "Rapid technology changes", "Team coordination"],
    rewards: ["Interactive entertainment creation", "Cutting-edge technology", "Global audience reach", "Creative collaboration", "Industry growth"]
  }
};

// Extract all unique job titles from the roles arrays for easy searching
export const getAllJobTitles = (): string[] => {
  const allTitles = new Set<string>();
  
  // Add main job titles
  Object.keys(jobDatabase).forEach(title => allTitles.add(title));
  
  // Extract individual roles from each job's roles array
  Object.values(jobDatabase).forEach(job => {
    job.roles.forEach(role => {
      // Extract job title from role string (before the salary part)
      const titleMatch = role.match(/^(.+?)\s*\(/);
      if (titleMatch) {
        allTitles.add(titleMatch[1].trim());
      }
    });
  });
  
  return Array.from(allTitles).sort();
};

// Find job by exact title or partial match
export const findJobByTitle = (searchTitle: string): JobDetail | null => {
  // First try exact match
  if (jobDatabase[searchTitle]) {
    return jobDatabase[searchTitle];
  }
  
  // Then try to find in roles
  for (const job of Object.values(jobDatabase)) {
    const matchingRole = job.roles.find(role => {
      const titleMatch = role.match(/^(.+?)\s*\(/);
      return titleMatch && titleMatch[1].trim().toLowerCase() === searchTitle.toLowerCase();
    });
    
    if (matchingRole) {
      // Create a customized job detail for this specific role
      const titleMatch = matchingRole.match(/^(.+?)\s*\(/);
      const salaryMatch = matchingRole.match(/\(([^)]+)\)/);
      
      return {
        ...job,
        title: titleMatch ? titleMatch[1].trim() : searchTitle,
        averageSalary: salaryMatch ? salaryMatch[1] : job.averageSalary,
        roles: [matchingRole] // Focus on this specific role
      };
    }
  }
  
  return null;
};