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
  source?: string;
  sourceUrl?: string;
  lastUpdated?: string;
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
    rewards: ["Interactive entertainment creation", "Cutting-edge technology", "Global audience reach", "Creative collaboration", "Industry growth"],
    source: "U.S. Bureau of Labor Statistics",
    sourceUrl: "https://www.bls.gov/ooh/arts-and-design/multimedia-artists-and-animators.htm",
    lastUpdated: "December 2024"
  },

  "Concept Artist": {
    title: "Concept Artist",
    genre: "Illustration & Concept Art",
    description: "Create visual representations of ideas and designs for games, films, and media before full production begins. Concept artists establish the visual tone, characters, environments, and props that guide entire production teams.",
    roles: ["Junior Concept Artist ($56-70K)", "Concept Artist ($70-86K)", "Senior Concept Artist ($90-130K)", "Lead Concept Artist ($100-140K)", "Art Director ($120-180K)"],
    averageSalary: "$70K - $130K",
    growthRate: "4-6% (Average)",
    skills: ["Photoshop", "Blender", "Maya", "ZBrush", "Perspective", "Color Theory", "Composition", "Visual Storytelling"],
    education: "Fine arts degree, illustration, or strong portfolio. Bachelor's preferred but portfolio is critical.",
    dailyTasks: ["Creating character concepts", "Environment design sketches", "Prop and vehicle designs", "Iterating on feedback", "Collaborating with directors"],
    jobMarketTrends: "Growing demand in gaming, film, animation, and streaming platforms. Integration into VR/AR, advertising, architecture, and product design expanding opportunities. Remote work has increased accessibility.",
    careerPath: ["Art Student", "Junior Concept Artist", "Mid-level Concept Artist", "Senior Concept Artist", "Lead Artist", "Art Director"],
    workEnvironment: "Game studios (Blizzard, Zynga, PlayStation), film studios (Meta, Netflix, Disney), advertising agencies, remote work",
    challenges: ["High competition", "Tight deadlines", "Keeping up with technology", "Client revision cycles", "Portfolio demands"],
    rewards: ["Shaping visual worlds", "Working on beloved franchises", "Creative influence", "Strong salary potential", "Industry recognition"],
    source: "Zippia, Glassdoor, U.S. Bureau of Labor Statistics",
    sourceUrl: "https://www.zippia.com/concept-artist-jobs/salary/",
    lastUpdated: "December 2024"
  },

  "Character Designer": {
    title: "Character Designer",
    genre: "Illustration & Concept Art",
    description: "Design and develop original characters for animation, video games, comics, and merchandise. Character designers create memorable personalities through visual design, including appearance, costumes, expressions, and poses.",
    roles: ["Junior Character Designer ($40-57K)", "Character Designer ($60-93K)", "Senior Character Designer ($90-130K)", "Character Art Director ($100-136K)"],
    averageSalary: "$60K - $130K",
    growthRate: "5% (Average)",
    skills: ["Character Anatomy", "Costume Design", "Expression Sheets", "Turnarounds", "Adobe Photoshop", "Procreate", "ZBrush", "Visual Storytelling"],
    education: "Bachelor's in animation, illustration, or fine arts. Strong portfolio with character work essential.",
    dailyTasks: ["Sketching character concepts", "Creating model sheets", "Designing costumes and accessories", "Expression and pose studies", "Collaborating with writers and animators"],
    jobMarketTrends: "Strong demand from gaming, streaming platforms, VR/AR, and mobile content. Animation studios, video game companies, and digital media sectors hiring aggressively.",
    careerPath: ["Student Artist", "Junior Character Designer", "Character Designer", "Senior Character Designer", "Lead Character Designer", "Art Director"],
    workEnvironment: "Animation studios (Pixar, DreamWorks, Disney), game studios (Activision Blizzard, Sony), freelance, remote teams",
    challenges: ["Capturing personality in design", "Balancing creativity with brand guidelines", "Meeting tight deadlines", "Competitive market"],
    rewards: ["Creating beloved characters", "Seeing designs come to life", "Diverse project types", "Strong earning potential", "Creative fulfillment"],
    source: "Glassdoor, ZipRecruiter, U.S. Bureau of Labor Statistics",
    sourceUrl: "https://www.glassdoor.com/Salaries/character-designer-salary-SRCH_KO0,18.htm",
    lastUpdated: "December 2024"
  },

  "3D Modeler": {
    title: "3D Modeler",
    genre: "3D & Sculpture",
    description: "Create three-dimensional digital models of characters, environments, props, and objects for games, films, architecture, and product visualization. 3D modelers use specialized software to build, texture, and optimize assets for various media.",
    roles: ["Junior 3D Modeler ($50-65K)", "3D Modeler ($65-80K)", "Senior 3D Modeler ($80-114K)", "3D Lead Artist ($100-140K)", "3D Manager ($117-202K)"],
    averageSalary: "$75K - $114K",
    growthRate: "8% (2022-2032) / 2% (2024-2034)",
    skills: ["Maya", "3ds Max", "Blender", "ZBrush", "Substance Painter", "UV Mapping", "Topology", "Game Engine Integration"],
    education: "Bachelor's in 3D animation, game design, or related field. Portfolio demonstrating technical and artistic skills essential.",
    dailyTasks: ["Creating 3D models from concepts", "UV unwrapping and texturing", "Optimizing models for real-time use", "Collaborating with animators and designers", "File management and version control"],
    jobMarketTrends: "Demand driven by video games, movies, TV, VR/AR, architectural visualization, and 3D printing. Global 3D modeling market expected 19.5% CAGR growth. Remote work opportunities increasing.",
    careerPath: ["3D Art Student", "Junior 3D Modeler", "3D Modeler", "Senior 3D Modeler", "Lead 3D Artist", "3D Art Director"],
    workEnvironment: "Game studios, film studios (DreamWorks, Blue Sky), architectural firms, product design companies, remote teams",
    challenges: ["Keeping up with software updates", "Meeting technical requirements", "Long hours during crunch", "Balancing artistic vision with constraints"],
    rewards: ["Creating immersive worlds", "Cutting-edge technology", "Strong salary growth (54% over 15 years)", "Diverse industries", "Creative problem-solving"],
    source: "Academy of Animated Art, Glassdoor, U.S. Bureau of Labor Statistics",
    sourceUrl: "https://www.bls.gov/ooh/arts-and-design/multimedia-artists-and-animators.htm",
    lastUpdated: "December 2024"
  },

  "Storyboard Artist": {
    title: "Storyboard Artist",
    genre: "Animation & Motion",
    description: "Create sequential visual narratives that translate scripts into visual sequences for animation, film, commercials, and video games. Storyboard artists establish shot composition, camera angles, character staging, and timing.",
    roles: ["Entry-Level Storyboard Artist ($40-60K)", "Storyboard Artist ($72-90K)", "Senior Storyboard Artist ($120-144K)", "Storyboard Director ($140-180K)"],
    averageSalary: "$69K - $120K",
    growthRate: "2-5% (Stable)",
    skills: ["Drawing", "Cinematography", "Visual Storytelling", "Toon Boom Storyboard Pro", "Adobe Photoshop", "Camera Angles", "Timing", "Panel Layout"],
    education: "Bachelor's in animation, illustration, or film. Strong portfolio with sequential art essential.",
    dailyTasks: ["Reading and analyzing scripts", "Sketching storyboard panels", "Determining camera angles and movement", "Timing sequences", "Collaborating with directors and writers"],
    jobMarketTrends: "Steady demand in animation, streaming services (Netflix, Disney+), video games, and advertising. VR/AR storyboarding emerging as new specialty. Freelance work common (seasonal projects).",
    careerPath: ["Student Artist", "Junior Storyboard Artist", "Storyboard Artist", "Senior Storyboard Artist", "Storyboard Supervisor", "Director"],
    workEnvironment: "Animation studios (Disney, DreamWorks, Nickelodeon), film production, advertising agencies, game studios, freelance",
    challenges: ["Tight deadlines", "Translating vision accurately", "Seasonal employment", "Meeting director expectations"],
    rewards: ["Shaping narrative visually", "Working on major productions", "Creative storytelling", "Union benefits (Animation Guild)", "Diverse projects"],
    source: "Glassdoor, Zippia, Animation Guild",
    sourceUrl: "https://www.glassdoor.com/Salaries/storyboard-artist-salary-SRCH_KO0,17.htm",
    lastUpdated: "December 2024"
  },

  "2D Animator": {
    title: "2D Animator",
    genre: "Animation & Motion",
    description: "Create frame-by-frame or rigged 2D animations for television, film, games, and digital media. 2D animators bring characters and scenes to life through movement, expression, and timing.",
    roles: ["Entry-Level 2D Animator ($46-58K)", "2D Animator ($62-73K)", "Senior 2D Animator ($78-113K)", "Animation Director ($100-140K)"],
    averageSalary: "$62K - $113K",
    growthRate: "2% (2024-2034)",
    skills: ["Traditional Animation", "Toon Boom Harmony", "Adobe Animate", "After Effects", "Timing", "Spacing", "Character Acting", "Lip Sync"],
    education: "Bachelor's in animation or related field. Demo reel demonstrating animation principles essential.",
    dailyTasks: ["Animating character performances", "Creating movement cycles", "Lip syncing dialogue", "Revising animations based on feedback", "Meeting production deadlines"],
    jobMarketTrends: "Steady demand from streaming platforms, video games, and mobile content. 59% of animators are self-employed. Growing use in advertising, education, and marketing.",
    careerPath: ["Animation Student", "Junior Animator", "2D Animator", "Senior Animator", "Lead Animator", "Animation Director"],
    workEnvironment: "Animation studios (Walt Disney, Titmouse), game studios, advertising agencies, freelance home studios",
    challenges: ["Repetitive strain injuries", "Tight deadlines", "Long hours during production", "Competitive market"],
    rewards: ["Bringing characters to life", "Working on beloved shows", "Creative expression", "Freelance flexibility", "Strong freelance rates ($50-100+/hr)"],
    source: "Glassdoor, ZipRecruiter, U.S. Bureau of Labor Statistics",
    sourceUrl: "https://www.bls.gov/ooh/arts-and-design/multimedia-artists-and-animators.htm",
    lastUpdated: "December 2024"
  },

  "Creature Designer": {
    title: "Creature Designer",
    genre: "Illustration & Concept Art",
    description: "Design fantastical and realistic creatures for games, films, and entertainment media. Creature designers blend anatomy knowledge with imagination to create believable monsters, aliens, and animals.",
    roles: ["Junior Creature Designer ($50-70K)", "Creature Designer ($70-100K)", "Senior Creature Designer ($90-130K)", "Lead Creature Designer ($110-150K)"],
    averageSalary: "$70K - $130K",
    growthRate: "4-6% (Average)",
    skills: ["Anatomy Study", "Creature Anatomy", "ZBrush", "Photoshop", "Sculpting", "Visual Development", "Biomechanics", "Texture Design"],
    education: "Fine arts degree with emphasis on creature/character design. Strong portfolio with creature work essential.",
    dailyTasks: ["Researching animal anatomy", "Sketching creature concepts", "Creating detailed designs", "Building 3D creature maquettes", "Collaborating with production teams"],
    jobMarketTrends: "Growing demand in fantasy films, horror games, and sci-fi productions. VR/AR creating new opportunities for immersive creature experiences.",
    careerPath: ["Art Student", "Junior Creature Designer", "Creature Designer", "Senior Creature Designer", "Lead Designer", "Art Director"],
    workEnvironment: "Film studios (ILM, Weta), game studios, VFX houses, freelance",
    challenges: ["Balancing fantasy with believability", "Meeting complex technical requirements", "High competition", "Evolving industry standards"],
    rewards: ["Creating memorable monsters", "Working on blockbuster films", "Pushing creative boundaries", "Industry recognition"],
    source: "Glassdoor, Animation Career Review",
    sourceUrl: "https://www.animationcareerreview.com/articles/concept-artist-career-profile",
    lastUpdated: "December 2024"
  },

  "Comic Book Artist": {
    title: "Comic Book Artist",
    genre: "Illustration & Concept Art",
    description: "Create sequential art for comic books, graphic novels, and webcomics. Comic book artists combine storytelling, character design, and dynamic compositions to tell visual stories panel by panel.",
    roles: ["Assistant Comic Artist ($25-40K)", "Comic Book Artist ($40-70K)", "Senior Comic Artist ($60-100K)", "Cover Artist ($50-120K)"],
    averageSalary: "$40K - $100K",
    growthRate: "Steady",
    skills: ["Sequential Art", "Inking", "Panel Layout", "Character Design", "Perspective", "Storytelling", "Digital Illustration", "Traditional Drawing"],
    education: "Art degree or strong portfolio. Published work or webcomic presence helpful.",
    dailyTasks: ["Creating page layouts", "Penciling pages", "Inking artwork", "Meeting publishing deadlines", "Collaborating with writers and colorists"],
    jobMarketTrends: "Digital platforms (Webtoon, Tapas) expanding opportunities. Graphic novels gaining mainstream acceptance. Indie publishing more accessible than ever.",
    careerPath: ["Student Artist", "Assistant Artist", "Comic Book Artist", "Senior Artist", "Cover Artist", "Creative Director"],
    workEnvironment: "Publishing houses (Marvel, DC, Image), indie publishers, self-publishing, home studio",
    challenges: ["Irregular income", "Tight deadlines", "Physical strain from drawing", "Market competition"],
    rewards: ["Visual storytelling", "Building dedicated fanbases", "Creative freedom", "Potential for IP ownership", "Convention culture"],
    source: "Zippia, Glassdoor",
    sourceUrl: "https://www.zippia.com/comic-book-artist-jobs/salary/",
    lastUpdated: "December 2024"
  },

  "Motion Graphics Designer": {
    title: "Motion Graphics Designer",
    genre: "Animation & Motion",
    description: "Create animated graphics, title sequences, and visual effects for video, broadcast, and digital media. Motion graphics designers combine animation, typography, and visual design to communicate messages dynamically.",
    roles: ["Junior Motion Designer ($45-60K)", "Motion Graphics Designer ($60-85K)", "Senior Motion Designer ($80-120K)", "Creative Director ($100-150K)"],
    averageSalary: "$60K - $120K",
    growthRate: "6% (Above Average)",
    skills: ["After Effects", "Cinema 4D", "Premiere Pro", "Illustrator", "Typography", "Animation Principles", "Color Theory", "Sound Design"],
    education: "Bachelor's in graphic design, animation, or motion graphics. Demo reel essential.",
    dailyTasks: ["Creating animated graphics", "Designing title sequences", "Animating infographics", "Collaborating with video editors", "Meeting broadcast deadlines"],
    jobMarketTrends: "High demand in advertising, broadcast, social media content, and streaming platforms. Video content explosion driving sustained growth.",
    careerPath: ["Junior Designer", "Motion Graphics Designer", "Senior Motion Designer", "Lead Designer", "Creative Director"],
    workEnvironment: "Advertising agencies, broadcast networks, production studios, in-house creative teams, freelance",
    challenges: ["Rapid project turnarounds", "Client revision cycles", "Keeping up with software", "Competitive market"],
    rewards: ["Dynamic creative work", "Diverse projects", "High demand", "Strong freelance potential", "Visible work"],
    source: "Glassdoor, U.S. Bureau of Labor Statistics",
    sourceUrl: "https://www.bls.gov/ooh/arts-and-design/multimedia-artists-and-animators.htm",
    lastUpdated: "December 2024"
  },

  "VFX Artist": {
    title: "VFX Artist",
    genre: "Animation & Motion",
    description: "Create visual effects for film, television, and games that seamlessly blend computer-generated imagery with live-action footage. VFX artists bring impossible scenes to life through digital artistry and technical expertise.",
    roles: ["Junior VFX Artist ($50-70K)", "VFX Artist ($70-100K)", "Senior VFX Artist ($90-140K)", "VFX Supervisor ($120-180K)"],
    averageSalary: "$70K - $140K",
    growthRate: "5% (Average)",
    skills: ["Nuke", "Houdini", "Maya", "After Effects", "Compositing", "Rotoscoping", "3D Tracking", "Simulation"],
    education: "Bachelor's in VFX, animation, or related field. Strong demo reel demonstrating VFX work essential.",
    dailyTasks: ["Compositing CGI with footage", "Creating particle effects", "Tracking and matchmoving", "Color grading VFX shots", "Collaborating with on-set supervisors"],
    jobMarketTrends: "Constant demand from blockbuster films, streaming content, and high-end television. Virtual production (LED stages) creating new opportunities.",
    careerPath: ["VFX Trainee", "Junior VFX Artist", "VFX Artist", "Senior VFX Artist", "VFX Lead", "VFX Supervisor"],
    workEnvironment: "VFX studios (ILM, Weta, DNEG), film production, streaming platforms, game studios",
    challenges: ["Long hours during crunch", "Complex technical requirements", "Tight deadlines", "Project-based employment"],
    rewards: ["Working on blockbuster films", "Cutting-edge technology", "Creative problem-solving", "High earning potential", "Industry recognition"],
    source: "Glassdoor, Animation Career Review, U.S. Bureau of Labor Statistics",
    sourceUrl: "https://www.bls.gov/ooh/arts-and-design/multimedia-artists-and-animators.htm",
    lastUpdated: "December 2024"
  },

  "Sound Designer": {
    title: "Sound Designer",
    genre: "Music & Audio Production",
    description: "Create audio elements, sound effects, and ambient soundscapes for film, games, theater, and digital media. Sound designers craft the auditory experience that enhances storytelling and immersion.",
    roles: ["Junior Sound Designer ($40-55K)", "Sound Designer ($55-85K)", "Senior Sound Designer ($80-120K)", "Audio Director ($100-150K)"],
    averageSalary: "$55K - $120K",
    growthRate: "4% (Average)",
    skills: ["Pro Tools", "Logic Pro", "Sound Libraries", "Field Recording", "Foley", "Synthesis", "Audio Mixing", "Game Audio Implementation"],
    education: "Bachelor's in audio engineering, sound design, or related field. Demo reel with sound work essential.",
    dailyTasks: ["Creating sound effects", "Recording foley", "Editing and layering audio", "Implementing audio in games", "Collaborating with directors and developers"],
    jobMarketTrends: "Growing demand from gaming, immersive media, VR/AR, and podcast production. Game audio particularly strong with industry growth.",
    careerPath: ["Audio Intern", "Junior Sound Designer", "Sound Designer", "Senior Sound Designer", "Lead Sound Designer", "Audio Director"],
    workEnvironment: "Game studios, film post-production, theater, recording studios, freelance",
    challenges: ["Irregular hours", "Technical complexity", "Client feedback cycles", "Equipment costs"],
    rewards: ["Creative audio crafting", "Enhancing storytelling", "Diverse project types", "Technical creativity", "Industry growth"],
    source: "Glassdoor, U.S. Bureau of Labor Statistics",
    sourceUrl: "https://www.bls.gov/ooh/media-and-communication/broadcast-and-sound-engineering-technicians.htm",
    lastUpdated: "December 2024"
  },

  "Photographer": {
    title: "Photographer",
    genre: "Photography & Film",
    description: "Capture images for commercial, editorial, portrait, and artistic purposes. Photographers use technical expertise and artistic vision to create compelling visual content across diverse specializations.",
    roles: ["Assistant Photographer ($25-40K)", "Staff Photographer ($40-60K)", "Commercial Photographer ($50-100K)", "Portrait Photographer ($40-80K)", "Fashion Photographer ($50-120K)"],
    averageSalary: "$40K - $100K",
    growthRate: "4% (Average)",
    skills: ["Camera Operation", "Lighting", "Composition", "Photo Editing", "Adobe Lightroom", "Photoshop", "Client Relations", "Business Management"],
    education: "Photography degree or extensive portfolio. Business skills essential for freelance work.",
    dailyTasks: ["Planning and executing shoots", "Setting up lighting", "Editing and retouching", "Client communication", "Marketing and booking"],
    jobMarketTrends: "E-commerce product photography growing rapidly. Portrait and event photography stable. Social media content creation expanding opportunities.",
    careerPath: ["Photography Student", "Assistant Photographer", "Staff Photographer", "Senior Photographer", "Studio Owner", "Creative Director"],
    workEnvironment: "Studios, on-location shoots, events, outdoor locations, home office",
    challenges: ["Equipment costs", "Irregular income", "Physical demands", "Market saturation", "Client management"],
    rewards: ["Creative expression", "Diverse subjects", "Flexible schedule", "Client relationships", "Entrepreneurial freedom"],
    source: "U.S. Bureau of Labor Statistics",
    sourceUrl: "https://www.bls.gov/ooh/media-and-communication/photographers.htm",
    lastUpdated: "December 2024"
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

// Get all job titles that have pages in the database
export const getAvailableJobTitles = (): string[] => {
  return Object.keys(jobDatabase).sort();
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