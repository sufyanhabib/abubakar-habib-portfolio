import { 
  Code2, 
  Network, 
  BrainCircuit, 
  Github, 
  Linkedin, 
  Mail, 
  ExternalLink, 
  Terminal, 
  Layers, 
  Cpu,
  Globe,
  Server,
  ShieldCheck,
  Search,
  Zap
} from "lucide-react";

export const portfolioData = {
  identity: {
    name: "Abubakar Habib",
    title: "Frontend Developer | Network Engineer | Aspiring AI Engineer",
    location: "Bihar, India",
    email: "sufyanhabib80@gmail.com",
    github: "https://github.com/sufyanhabib",
    linkedin: "#", // Placeholder
    codepen: "https://codepen.io/sufyanhabib",
    resumeUrl: "#", // Placeholder
    avatarUrl: "input_file_0.png",
    valueProp: "Engineering robust systems and crafting refined interfaces, backed by real-world networking experience, with a growing interest in Artificial Intelligence."
  },
  about: {
  story: `With a Master of Computer Applications (MCA) and hands-on experience in networking and IT infrastructure, I bring a practical, problem-solving mindset to frontend development.

I worked as a Junior Consultant on the BMC HIMS Project at Niveshan Technologies, where I supported IT infrastructure and network operations in a live production environment. My role involved handling ticketing systems, troubleshooting connectivity issues, monitoring system performance, and ensuring smooth day-to-day operations.

My journey started with networking, where I gained experience in IP addressing, system configuration, and troubleshooting. This has given me a deeper understanding of how systems work beyond the interface, which I apply while building modern, responsive web applications using React.

Currently, I am focused on strengthening my frontend development skills while exploring Artificial Intelligence to build more intelligent and reliable systems.`
},
  skills: [
    {
      category: "Frontend Engineering",
      description: "Crafting high-performance, accessible user interfaces with modern React architectures and fluid motion design.",
      icon: Code2,
      items: ["React", "JavaScript (ES6+)", "TypeScript", "Tailwind CSS", "Framer Motion", "Responsive Design", "HTML5/CSS3"]
    },
    {
      category: "Network Infrastructure",
      description: "Designing and troubleshooting robust network architectures with a focus on security, scalability, and performance.",
      icon: Network,
      items: ["IP Addressing & Subnetting", "VLAN Segmentation", "Switching & Routing", "OSPF & Static Routing", "Cisco CLI", "Troubleshooting (Ping/Traceroute)"]
    },
    {
      category: "Systems & Tools",
      description: "Leveraging industry-standard tools and server environments to streamline development and infrastructure management.",
      icon: Terminal,
      items: ["Git & GitHub", "Windows Server 2022", "Cisco Packet Tracer", "VS Code", "DNS & DHCP Basics", "Network Security Fundamentals"]
    },
    {
      category: "Future Direction",
      description: "Exploring the frontier of intelligent systems and advanced UI patterns to build the next generation of web products.",
      icon: BrainCircuit,
      items: ["Advanced React Patterns", "UI Engineering", "Intelligent Systems", "AI Integration"]
    }
  ],
  experience: [
    {
      role: "Junior Consultant",
      company: "Niveshan Technologies India Pvt. Ltd.",
      location: "Mumbai, India",
      period: "Jan 2025 – Jul 2025",
      description: "Provided critical IT infrastructure and network support for the BMC HMIS Project.",
      achievements: [
        "Managed daily operations including ticketing, troubleshooting, and system monitoring.",
        "Resolved complex connectivity issues and collaborated with senior teams for escalations.",
        "Ensured strict policy compliance while addressing diverse user requests."
      ]
    },
    {
      role: "Trainee Engineer",
      company: "NTPL Digital",
      location: "Noida, India",
      period: "Aug 2024 – Dec 2024",
      description: "Hands-on training in network fundamentals and server management.",
      achievements: [
        "Configured LAN/WAN setups and managed Windows Server environments.",
        "Implemented IP addressing schemes and performed OS installations.",
        "Documented technical procedures and built an internal knowledge base."
      ]
    },
    {
      role: "Summer Hackathon Participant",
      company: "Codédex",
      location: "Remote",
      period: "July 2024",
      description: "Completed Track 2: Brooklyn Stoop Sale Invitation.",
      achievements: [
        "Received a digital badge for successful completion.",
        "Developed interactive web components under hackathon constraints."
      ]
    },
    {
      role: "Open Source Contributor",
      company: "Hacktoberfest",
      location: "Global",
      period: "Oct 2023",
      description: "Engaged in global open-source event completing all required pull requests.",
      achievements: [
        "Contributed to diverse open-source projects.",
        "Demonstrated commitment to collaborative development within the community."
      ]
    },
    {
      role: "Master of Computer Applications",
      company: "Bihar University",
      location: "Bihar, India",
      period: "Dec 2019 - Dec 2022",
      description: "Starting point of the technical journey, mastering core computer science fundamentals.",
      achievements: [
        "Focused on systems, networking, and software engineering.",
        "Built foundational projects in C, Java, and Web Technologies."
      ]
    }
  ],
  projects: [
    {
      title: "FoxFoods",
      description: "A comprehensive food delivery and management platform built with modern web technologies.",
      techStack: ["React", "Node.js", "MongoDB", "Tailwind CSS"],
      type: "github",
      codeUrl: "https://github.com/Abhishek-090/FoxFoods",
      liveUrl: "https://fox-foods.vercel.app/",
      image: ""
    },
    {
      title: "Brooklyn Stoop Sale",
      description: "An interactive invitation for a Brooklyn-themed stoop sale, developed for the Codédex hackathon.",
      techStack: ["HTML", "CSS", "JavaScript"],
      type: "github",
      codeUrl: "https://github.com/sufyanhabib/Brooklyn-Stoop_Sale",
      liveUrl: "https://brooklyn-stoop-sale-khaki.vercel.app",
      image: ""
    },
    {
      title: "Aro Pharma Website",
      description: "A professional pharmaceutical website showcasing products and corporate information.",
      techStack: ["React", "Tailwind CSS", "Framer Motion"],
      type: "github",
      codeUrl: "https://github.com/sufyanhabib/-aro-pharma-website",
      liveUrl: "https://aro-pharma.vercel.app/",
      image: ""
    },
    {
      title: "Systems Portfolio",
      description: "My personal portfolio showcasing the intersection of networking and frontend engineering.",
      techStack: ["React", "TypeScript", "Tailwind CSS", "Framer Motion"],
      type: "github",
      codeUrl: "https://github.com/sufyanhabib/abubakar-habib-portfolio",
      liveUrl: "https://abubakar-habib.vercel.app/",
      image: ""
    },
    {
      title: "Interactive UI Component",
      description: "A premium interactive UI component built on CodePen showcasing advanced CSS and JS.",
      techStack: ["HTML", "CSS", "JavaScript"],
      type: "codepen",
      codeUrl: "https://codepen.io/sufyanhabib/pen/qEadKvx",
      liveUrl: "https://codepen.io/sufyanhabib/full/qEadKvx",
      image: ""
    },
    {
      title: "Modern Dashboard Concept",
      description: "A sleek, dark-themed dashboard concept with fluid animations.",
      techStack: ["CSS", "SVG", "Animation"],
      type: "codepen",
      codeUrl: "https://codepen.io/sufyanhabib/pen/YPGPEdw",
      liveUrl: "https://codepen.io/sufyanhabib/full/YPGPEdw",
      image: ""
    },
    {
      title: "Glassmorphism UI Kit",
      description: "Exploring the limits of glassmorphism in modern web design.",
      techStack: ["CSS", "Glassmorphism"],
      type: "codepen",
      codeUrl: "https://codepen.io/sufyanhabib/pen/pvEvdxV",
      liveUrl: "https://codepen.io/sufyanhabib/full/pvEvdxV",
      image: ""
    },
    {
      title: "Dynamic Data Visualization",
      description: "Interactive data visualization using pure CSS and minimal JS.",
      techStack: ["D3.js", "SVG", "JavaScript"],
      type: "codepen",
      codeUrl: "https://codepen.io/sufyanhabib/pen/YPGzNqP",
      liveUrl: "https://codepen.io/sufyanhabib/full/YPGzNqP",
      image: ""
    },
    {
      title: "Neumorphic Interface",
      description: "A study in neumorphic design patterns and accessibility.",
      techStack: ["CSS", "Neumorphism"],
      type: "codepen",
      codeUrl: "https://codepen.io/sufyanhabib/pen/dPpyNGb",
      liveUrl: "https://codepen.io/sufyanhabib/full/dPpyNGb",
      image: ""
    },
    {
      title: "Creative Coding Experiment",
      description: "Generative art and creative coding patterns.",
      techStack: ["Canvas API", "JavaScript"],
      type: "codepen",
      codeUrl: "https://codepen.io/sufyanhabib/pen/rNbboaz",
      liveUrl: "https://codepen.io/sufyanhabib/full/rNbboaz",
      image: ""
    },
    {
      title: "Advanced Layout System",
      description: "A robust CSS Grid and Flexbox layout system for complex applications.",
      techStack: ["CSS Grid", "Flexbox"],
      type: "codepen",
      codeUrl: "https://codepen.io/sufyanhabib/pen/LYvzMGR",
      liveUrl: "https://codepen.io/sufyanhabib/full/LYvzMGR",
      image: ""
    }
  ],
  learningJourney: [
    {
      milestone: "Foundations",
      description: "Mastered core web technologies and networking fundamentals during MCA."
    },
    {
      milestone: "Practical Implementation",
      description: "Built real-world network simulations and frontend prototypes."
    },
    {
      milestone: "Advanced Specialization",
      description: "Deepening expertise in React architecture via Frontend Masters and professional labs."
    },
    {
      milestone: "Future: AI Engineering",
      description: "Exploring the integration of LLMs and intelligent agents into modern web products."
    }
  ],
  certifications: [
    { name: "CCNA (Routing & Switching)", status: "Hands-on Practice" },
    { name: "Framework Valley: React Course", status: "Certificate" },
    { name: "The Legend of Python", status: "Certificate" },
    { name: "Hacktoberfest 2023", status: "Digital Badge" }
  ],
  articles: [
    {
      id: "ccna-200-301-ch1-networking-fundamentals",
      title: {
        hinglish: "CCNA 200-301 — Chapter 1: Networking Fundamentals",
        english: "CCNA 200-301 — Chapter 1: Networking Fundamentals"
      },
      excerpt: {
        hinglish: "Devices ka interconnection, Intranet vs Internet, LAN/MAN/WAN/CAN/SOHO topologies, communication protocols, TCP/IP layers aur Encapsulation vs Decapsulation ki complete guide.",
        english: "A complete guide to device interconnection, Intranet vs Internet, LAN/MAN/WAN/CAN/SOHO topologies, communication protocols, TCP/IP layers, and Encapsulation vs Decapsulation."
      },
      meta: {
        author: "Habib",
        publishedAt: "Oct 31, 2026",
        readTime: "15 min read",
        category: "Networking",
        tags: ["CCNA 200-301", "Networking", "Protocols", "LAN/WAN", "TCP/IP"],
        likes: 156,
        views: 1840
      },
      featured: true,
      content: {
        hinglish: [
          {
            heading: "01. Network",
            blocks: [
              { type: "heading", value: "Network Kya Hai?" },
              { type: "bullets", value: [
                "Devices ka ek fully interconnected group network kehlata hai.",
                "Dusre words mein, hum network ko networking devices ke interconnection ke roop mein define kar sakte hain, jo data exchange karne ke liye media ki help karta hai."
              ]},
              { type: "paragraph", value: "Modern networks mein, users requirements ke basis par different types ke traffic exchange karte hain:" },
              { type: "bullets", value: [
                "Data traffic",
                "Audio traffic",
                "Video traffic"
              ]}
            ]
          },
          {
            heading: "02. Intranet vs Internet",
            blocks: [
              { type: "heading", value: "Intranet" },
              { type: "bullets", value: [
                "Kisi organization ke internal network ko Intranet kaha jata hai."
              ]},
              { type: "heading", value: "Internet" },
              { type: "bullets", value: [
                "Kai different networks ka interconnection Internet kehlata hai."
              ]},
              { type: "heading", value: "Networking" },
              { type: "bullets", value: [
                "Networking, jise computer networking bhi kaha jata hai, ek information system mein shared media par devices ke beech data exchange karne ki practice hai.",
                "Networking mein sirf network ki designing, construction aur use hi include nahi hota, balki network infrastructure, software aur policies ka management, maintenance aur operation bhi include hota hai."
              ]}
            ]
          },
          {
            heading: "03. Network Expectations",
            blocks: [
              { type: "heading", value: "Fault Tolerance" },
              { type: "callout", variant: "info", value: "Network ko hardware aur software failure ke impact ko limit karna chahiye aur failure hone par quickly recover karna chahiye." },
              { type: "heading", value: "Scalability" },
              { type: "callout", variant: "success", value: "Network ko existing users ki service ko impact kiye bina naye users aur applications ko quickly support karne ke liye expand hone mein capable hona chahiye." }
            ]
          },
          {
            heading: "04. Basics of Communication",
            blocks: [
              { type: "heading", value: "Communication Pipeline Components" },
              { type: "bullets", value: [
                "Message source",
                "Encoding – Input transducer",
                "Transmitter – NIC",
                "Media",
                "Receiver – NIC",
                "Decoding – Output transducer",
                "Message destination"
              ]}
            ]
          },
          {
            heading: "05. Network Types – Geographical Area",
            blocks: [
              { type: "heading", value: "Geographical Network Classification" },
              { type: "table", value: [
                ["Network Types", "Stands for"],
                ["LAN", "Local Area Network"],
                ["MAN", "Metropolitan Area Network"],
                ["WAN", "Wide Area Network"],
                ["CAN", "Campus Area Network"],
                ["SAN", "Storage Area Network"],
                ["SOHO", "Small Office Home Office"],
                ["Another Terms are also used", "Enterprise Network, Data Center"]
              ]},
              { type: "heading", value: "Local Area Network (LAN)" },
              { type: "bullets", value: [
                "Ek aisa network jo ek small geographical area ke liye designed hota hai.",
                "Example ke liye, kisi company ya organization ka ek department."
              ]},
              { type: "paragraph", value: "LAN Components are:" },
              { type: "bullets", value: [
                "PCs",
                "NICs (Network Interface Cards)",
                "Cables & Connectors",
                "Printers",
                "Scanners",
                "Servers"
              ]},
              { type: "heading", value: "Metropolitan Area Network (MAN)" },
              { type: "bullets", value: [
                "Ek aisa network jo LAN technology ka use karke poore city ko cover karta hai, MAN kehlata hai.",
                "Yeh LAN ka ek bigger version hai."
              ]},
              { type: "paragraph", value: "MAN ke kuch examples-" },
              { type: "bullets", value: [
                "A cable operator network",
                "A local ISP"
              ]},
              { type: "heading", value: "Wide Area Network (WAN)" },
              { type: "bullets", value: [
                "Ek aisa network jo data (voice, image, aur video information) ke transmission ke liye long-distance cover karta hai, WAN kehlata hai.",
                "Yeh generally cities aur countries tak span karta hai.",
                "Example – Internet"
              ]},
              { type: "paragraph", value: "WAN components are-" },
              { type: "bullets", value: [
                "Routers",
                "Leased lines",
                "Broadband connections",
                "Service providers"
              ]},
              { type: "heading", value: "Campus Area Network (CAN)" },
              { type: "bullets", value: [
                "Ek aisa network jo campus par users ya employees ko connectivity provide karne ke liye designed hota hai.",
                "Example – kisi college ya university ka campus.",
                "Yeh LAN ka ek bigger version hai."
              ]},
              { type: "heading", value: "SOHO" },
              { type: "bullets", value: [
                "Small Office Home Office – chhoti enterprises aur homes mein network, jahan users ki number kam hoti hai."
              ]}
            ]
          },
          {
            heading: "06. Communication Rules & Protocols",
            blocks: [
              { type: "heading", value: "Communication Rules" },
              { type: "bullets", value: [
                "Communication ke rules ko protocols bhi kaha jata hai."
              ]},
              { type: "paragraph", value: "Communication components include:" },
              { type: "bullets", value: [
                "Sender and receiver.",
                "Common language.",
                "Speed and timing.",
                "Confirmation requirements."
              ]},
              { type: "heading", value: "Protocols – Proprietary vs Standard" },
              { type: "paragraph", value: "Computers ke andar ya computers ke beech message exchange ke liye rules aur guidelines ka set." },
              { type: "heading", value: "Proprietary Protocols" },
              { type: "paragraph", value: "Proprietary protocols ek particular company ke dwara owned aur protected hote hain." },
              { type: "bullets", value: [
                "Pros: Typically specific features aur capabilities hoti hain.",
                "Pros: Unke devices ke saare elements ek-doosre ke compatible hote hain.",
                "Cons: Specific to a company.",
                "Cons: Licensing fees."
              ]},
              { type: "heading", value: "Standard Protocols" },
              { type: "paragraph", value: "Aise protocols jo kisi bhi equipment vendor ke wide range of device types mein include kiye ja sakte hain." },
              { type: "bullets", value: [
                "Pros: Kisi bhi vendor ke dwara use kiye ja sakte hain.",
                "Pros: Vendor interoperability.",
                "Cons: Security issues."
              ]},
              { type: "table", value: [
                ["Standard Body", "Protocols / Standards"],
                ["IEEE standard", "802.3, 802.11"],
                ["IETF standard", "IP, TCP, HTTP, FTP"]
              ]}
            ]
          },
          {
            heading: "07. Network Models & Encapsulation",
            blocks: [
              { type: "heading", value: "What is a Network Model?" },
              { type: "bullets", value: [
                "Ek network model different systems ke beech communication accomplish karne ke liye ek design ya architecture ko represent karta hai.",
                "Network models ko network stacks ya protocol suites bhi kaha jata hai.",
                "Ek network model layers se bana hota hai.",
                "Har layer communication process ki specific functionality ko represent karti hai.",
                "Protocols layers ke andar specified hote hain."
              ]},
              { type: "heading", value: "Different Layers and Protocols" },
              { type: "table", value: [
                ["Layer", "Protocols"],
                ["Application", "HTTP, SMTP, RTP, DNS"],
                ["Transport", "TCP, UDP"],
                ["Internet", "IP, ICMP"],
                ["Link", "DSL, SONET, 802.11, Ethernet"]
              ]},
              { type: "heading", value: "Encapsulation vs Decapsulation" },
              { type: "callout", variant: "info", value: "Encapsulation: Kisi particular layer par data ke aas-paas headers aur trailers ke form mein extra information add karne ki process ko encapsulation kehte hain." },
              { type: "callout", variant: "warning", value: "Decapsulation: Kisi particular layer par data ke aas-paas headers aur trailers ke form mein extra information remove karne ki process ko decapsulation kehte hain." },
              { type: "simulation", simType: "osi-pdu-simulator", value: "Interactive OSI & TCP/IP Encapsulation / Decapsulation Lab" },
              { type: "simulation", simType: "connected-dots-lab", value: "ConnectedDots × Packet.School Interactive LAN Observation Lab" }
            ]
          }
        ],
        english: [
          {
            heading: "01. Network",
            blocks: [
              { type: "heading", value: "What is a Network?" },
              { type: "bullets", value: [
                "A fully interconnected group of devices is called a network.",
                "In other words, we can define a network as an interconnection of networking devices that helps exchange data over media."
              ]},
              { type: "paragraph", value: "In modern networks, users exchange different types of traffic based on requirements:" },
              { type: "bullets", value: [
                "Data traffic",
                "Audio traffic",
                "Video traffic"
              ]}
            ]
          },
          {
            heading: "02. Intranet vs Internet",
            blocks: [
              { type: "heading", value: "Intranet" },
              { type: "bullets", value: [
                "An organization's internal network is called an Intranet."
              ]},
              { type: "heading", value: "Internet" },
              { type: "bullets", value: [
                "The interconnection of many different networks is called the Internet."
              ]},
              { type: "heading", value: "Networking" },
              { type: "bullets", value: [
                "Networking, also known as computer networking, is the practice of exchanging data between devices over shared media in an information system.",
                "Networking includes not only the design, construction, and use of a network, but also the management, maintenance, and operation of network infrastructure, software, and policies."
              ]}
            ]
          },
          {
            heading: "03. Network Expectations",
            blocks: [
              { type: "heading", value: "Fault Tolerance" },
              { type: "callout", variant: "info", value: "A network should limit the impact of hardware and software failures and recover quickly when a failure occurs." },
              { type: "heading", value: "Scalability" },
              { type: "callout", variant: "success", value: "A network should be capable of expanding quickly to support new users and applications without impacting the service delivered to existing users." }
            ]
          },
          {
            heading: "04. Basics of Communication",
            blocks: [
              { type: "heading", value: "Communication Pipeline Components" },
              { type: "bullets", value: [
                "Message source",
                "Encoding – Input transducer",
                "Transmitter – NIC",
                "Media",
                "Receiver – NIC",
                "Decoding – Output transducer",
                "Message destination"
              ]}
            ]
          },
          {
            heading: "05. Network Types – Geographical Area",
            blocks: [
              { type: "heading", value: "Geographical Network Classification" },
              { type: "table", value: [
                ["Network Types", "Stands for"],
                ["LAN", "Local Area Network"],
                ["MAN", "Metropolitan Area Network"],
                ["WAN", "Wide Area Network"],
                ["CAN", "Campus Area Network"],
                ["SAN", "Storage Area Network"],
                ["SOHO", "Small Office Home Office"],
                ["Another Terms are also used", "Enterprise Network, Data Center"]
              ]},
              { type: "heading", value: "Local Area Network (LAN)" },
              { type: "bullets", value: [
                "A network designed for a small geographical area.",
                "For example, a single department of a company or organization."
              ]},
              { type: "paragraph", value: "LAN Components are:" },
              { type: "bullets", value: [
                "PCs",
                "NICs (Network Interface Cards)",
                "Cables & Connectors",
                "Printers",
                "Scanners",
                "Servers"
              ]},
              { type: "heading", value: "Metropolitan Area Network (MAN)" },
              { type: "bullets", value: [
                "A network that covers an entire city using LAN technology is called a MAN.",
                "It is a bigger version of a LAN."
              ]},
              { type: "paragraph", value: "Examples of MAN:" },
              { type: "bullets", value: [
                "A cable operator network",
                "A local ISP"
              ]},
              { type: "heading", value: "Wide Area Network (WAN)" },
              { type: "bullets", value: [
                "A network that covers long distances for the transmission of data (voice, image, and video information) is called a WAN.",
                "It generally spans across cities and countries.",
                "Example – Internet"
              ]},
              { type: "paragraph", value: "WAN components are:" },
              { type: "bullets", value: [
                "Routers",
                "Leased lines",
                "Broadband connections",
                "Service providers"
              ]},
              { type: "heading", value: "Campus Area Network (CAN)" },
              { type: "bullets", value: [
                "A network designed to provide connectivity to users or employees across a campus.",
                "Example – a college or university campus.",
                "It is a bigger version of a LAN."
              ]},
              { type: "heading", value: "SOHO" },
              { type: "bullets", value: [
                "Small Office Home Office – a network in small enterprises and homes where the number of users is small."
              ]}
            ]
          },
          {
            heading: "06. Communication Rules & Protocols",
            blocks: [
              { type: "heading", value: "Communication Rules" },
              { type: "bullets", value: [
                "The rules of communication are also called protocols."
              ]},
              { type: "paragraph", value: "Communication components include:" },
              { type: "bullets", value: [
                "Sender and receiver.",
                "Common language.",
                "Speed and timing.",
                "Confirmation requirements."
              ]},
              { type: "heading", value: "Protocols – Proprietary vs Standard" },
              { type: "paragraph", value: "A set of rules and guidelines for exchanging messages within or between computers." },
              { type: "heading", value: "Proprietary Protocols" },
              { type: "paragraph", value: "Proprietary protocols are owned and protected by a particular company." },
              { type: "bullets", value: [
                "Pros: Typically have specific features and capabilities.",
                "Pros: All elements of their devices are compatible with each other.",
                "Cons: Specific to a company.",
                "Cons: Licensing fees."
              ]},
              { type: "heading", value: "Standard Protocols" },
              { type: "paragraph", value: "Protocols that can be included across a wide range of device types from any equipment vendor." },
              { type: "bullets", value: [
                "Pros: Can be used by any vendor.",
                "Pros: Vendor interoperability.",
                "Cons: Security issues."
              ]},
              { type: "table", value: [
                ["Standard Body", "Protocols / Standards"],
                ["IEEE standard", "802.3, 802.11"],
                ["IETF standard", "IP, TCP, HTTP, FTP"]
              ]}
            ]
          },
          {
            heading: "07. Network Models & Encapsulation",
            blocks: [
              { type: "heading", value: "What is a Network Model?" },
              { type: "bullets", value: [
                "A network model represents a design or architecture to accomplish communication between different systems.",
                "Network models are also called network stacks or protocol suites.",
                "A network model is made up of layers.",
                "Each layer represents specific functionality of the communication process.",
                "Protocols are specified inside the layers."
              ]},
              { type: "heading", value: "Different Layers and Protocols" },
              { type: "table", value: [
                ["Layer", "Protocols"],
                ["Application", "HTTP, SMTP, RTP, DNS"],
                ["Transport", "TCP, UDP"],
                ["Internet", "IP, ICMP"],
                ["Link", "DSL, SONET, 802.11, Ethernet"]
              ]},
              { type: "heading", value: "Encapsulation vs Decapsulation" },
              { type: "callout", variant: "info", value: "Encapsulation: The process of adding extra information in the form of headers and trailers around data at a particular layer." },
              { type: "callout", variant: "warning", value: "Decapsulation: The process of removing extra information in the form of headers and trailers around data at a particular layer." },
              { type: "simulation", simType: "osi-pdu-simulator", value: "Interactive OSI & TCP/IP Encapsulation / Decapsulation Lab" },
              { type: "simulation", simType: "connected-dots-lab", value: "ConnectedDots × Packet.School Interactive LAN Observation Lab" }
            ]
          }
        ]
      }
    },
    {
      id: "ccna-200-301-ch2-networking-models",
      title: {
        hinglish: "CCNA 200-301 — Chapter 2: Networking Models",
        english: "CCNA 200-301 — Chapter 2: Networking Models"
      },
      excerpt: {
        hinglish: "OSI aur TCP/IP models ka history, 7 layers architecture (Physical, Data Link, Network, Transport, Session, Presentation, Application), Cabling, MAC/IP, TCP vs UDP aur Application Layer protocols ki complete guide.",
        english: "Complete guide to OSI and TCP/IP models, 7-layer architecture (Physical, Data Link, Network, Transport, Session, Presentation, Application), Cabling, MAC/IP, TCP vs UDP, and Application Layer protocols."
      },
      meta: {
        author: "Habib",
        publishedAt: "Oct 31, 2026",
        readTime: "35 min read",
        category: "Networking",
        tags: ["CCNA 200-301", "OSI Model", "TCP/IP", "MAC & IP", "TCP/UDP", "Protocols"],
        likes: 178,
        views: 2150
      },
      featured: true,
      content: {
        hinglish: [
          {
            heading: "01. History of Networking Models",
            blocks: [
              { type: "heading", value: "History of Networking Models" },
              { type: "bullets", value: [
                "Jab networking ko duniya mein introduce kiya gaya, tab kuch major vendors the jo proprietary models use kar rahe the.",
                "For example, DEC (Digital Equipment Corporation) ka DEC solution aur IBM ka SNA (System Network Architecture) model, jiska matlab tha ki yeh sirf proprietary systems ke liye hi work karta tha.",
                "Vendor interoperability ek bada issue tha.",
                "Is issue ko solve karne ke liye, International Organization for Standardization (ISO) ne OSI (Open Systems Interconnection) reference model develop kiya.",
                "OSI model ke alawa, DoD USA ne bhi TCP/IP protocol stack develop kiya.",
                "OSI model ek reference model hai, whereas TCP/IP model ek actual implementation hai jise hum Internet ka use karke data transmit karne ke liye use karte hain."
              ]}
            ]
          },
          {
            heading: "02. OSI Model",
            blocks: [
              { type: "heading", value: "Open System Interconnection (OSI)" },
              { type: "bullets", value: [
                "OSI ka full form Open System Interconnection hai.",
                "Ise ISO ne late 1980s mein develop kiya tha.",
                "Ismein 7 layers hoti hain."
              ]},
              { type: "heading", value: "Software Layers" },
              { type: "bullets", value: [
                "Application Layer",
                "Presentation Layer",
                "Session Layer"
              ]},
              { type: "heading", value: "Transport Layer" },
              { type: "callout", variant: "info", value: "Transport Layer — Heart of OSI" },
              { type: "heading", value: "Hardware Layers" },
              { type: "bullets", value: [
                "Network Layer",
                "Data Link Layer",
                "Physical Layer"
              ]}
            ]
          },
          {
            heading: "03. TCP/IP Model",
            blocks: [
              { type: "heading", value: "TCP/IP Network Model" },
              { type: "bullets", value: [
                "TCP/IP network model ka naam do major protocols se liya gaya hai, Transmission Control Protocol (TCP) aur Internet Protocol (IP)."
              ]},
              { type: "heading", value: "TCP/IP (Old & New) vs OSI Model" },
              { type: "table", value: [
                ["4-Layer TCP/IP", "5-Layer TCP/IP", "OSI Model"],
                ["4. Application Layer", "5. Application Layer", "7. Application Layer"],
                ["—", "—", "6. Presentation Layer"],
                ["—", "—", "5. Session Layer"],
                ["3. Transport Layer", "4. Transport Layer", "4. Transport Layer"],
                ["2. Internet Layer", "3. Network Layer", "3. Network Layer"],
                ["1. Link", "2. Data Link Layer", "2. Data Link Layer"],
                ["—", "1. Physical Layer", "1. Physical Layer"]
              ]}
            ]
          },
          {
            heading: "04. Benefits of Layered Approach & PDU",
            blocks: [
              { type: "heading", value: "Benefits of Layered Approach" },
              { type: "bullets", value: [
                "Ek layer mein hone wale changes ko uske above aur below wale other layers ko affect karne se prevent karta hai.",
                "Networking functions aur capabilities ko describe karne ke liye ek common language provide karta hai.",
                "Samajhna easier hota hai."
              ]},
              { type: "heading", value: "Same Layer vs Adjacent Layer Interaction" },
              { type: "bullets", value: [
                "Same layer interaction different computers ke beech hota hai jab two computers interact karte hain. For example – sender ka network layer receiver ke network layer ke saath interact karega.",
                "Adjacent layer interaction same computer ke andar hota hai jab data ek layer se another layer (upper to lower aur vice-versa) ko pass kiya jata hai, OSI ya TCP/IP model mein."
              ]},
              { type: "heading", value: "PDU – Protocol Data Unit" },
              { type: "paragraph", value: "Ek particular layer par appropriate header aur trailer ke saath bits ko Protocol Data Unit (PDU) kehte hain." },
              { type: "table", value: [
                ["Layer", "Protocol Data Unit (PDU)"],
                ["Application", "Data"],
                ["Transport", "Segment"],
                ["Network", "Packet or Datagram"],
                ["Data Link", "Frame"],
                ["Physical", "Bits"]
              ]},
              { type: "callout", variant: "info", value: "LH – Link Header | LT – Link Trailer" }
            ]
          },
          {
            heading: "05. Physical Layer (Layer 1) & Topologies",
            blocks: [
              { type: "heading", value: "Physical Layer – Layer 1" },
              { type: "bullets", value: [
                "Yeh OSI model ki first layer hai.",
                "Ismein topology aur hardware consist karte hain."
              ]},
              { type: "paragraph", value: "Hardware components-" },
              { type: "bullets", value: [
                "Transmission media: Guided - cables | Unguided – wireless",
                "Connectors",
                "NIC"
              ]},
              { type: "paragraph", value: "Network topology refer karti hai ki aapke network par different devices physically ya logically ek-doosre ke saath kaise arranged hain. Kuch common topologies hain:" },
              { type: "bullets", value: [
                "Bus topology",
                "Star topology",
                "Ring topology",
                "Mesh topology"
              ]},
              { type: "heading", value: "Types of Topologies" },
              { type: "bullets", value: [
                "Bus topology: Nodes ek single cable se connected hote hain jo network ke ek end se doosre end tak ek single direction mein run karti hai.",
                "Star topology: Network ka har node ek central hub se coaxial, twisted-pair, ya fiber-optic cable ke through directly connected hota hai. Ek server ki tarah act karte hue, yeh central node data transmission ko manage karta hai.",
                "Ring topology: Nodes ek circle (ya ring) mein arranged hote hain. Data ring network ke through either one direction ya dono directions mein travel kar sakta hai, jahan har device ke exactly two neighbors hote hain.",
                "Mesh topology: Mesh topology point-to-point connections ka ek elaborate structure hai jahan nodes interconnected hote hain. Mesh networks full ya partial mesh ho sakte hain.",
                "Tree topology: Tree topology mein nodes kaise connected hain, uske liye parent-child hierarchy hoti hai. Central node network ke liye trunk ki tarah function karta hai, jisme nodes branch-like fashion mein bahar ki taraf extend hote hain."
              ]},
              { type: "heading", value: "Physical Layer Functions" },
              { type: "bullets", value: [
                "Physical layer OSI reference model ki lowest layer hai.",
                "Yeh ek computer se doosre computer tak medium par bits ko send aur receive karti hai.",
                "Yeh medium par bits place karne ke liye electric current aur light modulation ka use karti hai.",
                "Yeh layer bits ke meaning se concerned nahi hoti aur network ke physical connection ke setup ke saath-saath signals ki transmission aur reception se deal karti hai."
              ]}
            ]
          },
          {
            heading: "06. Connection Media – Copper & Coaxial",
            blocks: [
              { type: "heading", value: "Connection Media" },
              { type: "bullets", value: [
                "Jab data ko devices ke beech share karna hota hai, tab hum un devices ko interconnect karne ke liye kisi medium ka use karte hain.",
                "Medium ko media/channel/path/cable etc. bhi kaha jata hai.",
                "Types of media: Guided (wired) | Un-guided (wireless)"
              ]},
              { type: "table", value: [
                ["Guided Media (Wired)", "Unguided Media (Wireless)"],
                ["Twisted Pair Cable", "Radio Wave"],
                ["Coaxial Cable", "Microwaves"],
                ["Optical Fiber Cable", "Infrared"]
              ]},
              { type: "heading", value: "Guided Media – Twisted Pair Cable" },
              { type: "bullets", value: [
                "A twisted pair cable mein 4 pairs of insulated copper wires hote hain, jo ek-doosre ke saath twisted hote hain aur parallel mein run karte hain.",
                "Pairs ko crosstalk, yani adjacent pairs se generate hone wale noise, se protection dene ke liye twist kiya jata hai.",
                "Iska use telephone communications aur most modern Ethernet networks mein hota hai."
              ]},
              { type: "heading", value: "Unshielded Twisted Pair (UTP)" },
              { type: "bullets", value: [
                "UTP cable 4 pairs of wires se composed hoti hai. UTP cable mein 8 individual copper wires mein se har wire ek insulating material se covered hoti hai."
              ]},
              { type: "heading", value: "Shielded Twisted Pair (STP)" },
              { type: "bullets", value: [
                "STP cable 4 pairs of wires se composed hoti hai. Wires ki har pair metallic foil mein wrapped hoti hai. Uske baad four pairs of wires ko overall metallic braid ya foil mein wrap kiya jata hai."
              ]},
              { type: "heading", value: "Coaxial Cable" },
              { type: "bullets", value: [
                "Coaxial cables, commonly coax ke naam se bhi jaane jate hain, metal shielding wale copper cables hote hain jo noise ke against immunity provide karne ke liye designed hote hain."
              ]},
              { type: "paragraph", value: "Uses-" },
              { type: "bullets", value: [
                "In analog telephone networks.",
                "In cable TV networks.",
                "In MAN."
              ]},
              { type: "callout", variant: "info", value: "Coaxial Layers: Protective Plastic Cover → Braided Outer Conductor → Inner Insulator → Inner Conducting Core" }
            ]
          },
          {
            heading: "07. Optical Fiber & Unguided Media",
            blocks: [
              { type: "heading", value: "Optical Fiber Cable" },
              { type: "bullets", value: [
                "Optical fiber pure glass ka ek bahut thin strand hota hai jo long distances tak light ke liye waveguide ki tarah act karta hai."
              ]},
              { type: "paragraph", value: "Fiber optic cable do layers of glass se composed hoti hai:" },
              { type: "bullets", value: [
                "The core, jo actual light signal carry karta hai.",
                "The cladding, jo core ko surround karne wali glass ki ek layer hoti hai."
              ]},
              { type: "paragraph", value: "Types of fiber media-" },
              { type: "bullets", value: [
                "Single-mode fiber",
                "Multimode fiber"
              ]},
              { type: "heading", value: "Single-Mode vs Multimode" },
              { type: "heading", value: "Single-Mode" },
              { type: "bullets", value: [
                "Light pulses ko ek single path ke along carry karta hai.",
                "Light source ke roop mein Laser use karta hai.",
                "Higher installation cost.",
                "Lower loss aur higher bandwidth.",
                "60km+ distance cover karta hai.",
                "Suitable for – WAN, MAN, CAN networks."
              ]},
              { type: "heading", value: "Multimode" },
              { type: "bullets", value: [
                "Light waves different angles par travel karti hain.",
                "Light source ke roop mein LED use karta hai.",
                "Lower installation cost.",
                "Higher loss aur lower bandwidth.",
                "Distance up to 2kms.",
                "Suitable for – LAN, SAN, Datacenter networks."
              ]},
              { type: "heading", value: "Unguided Media" },
              { type: "bullets", value: [
                "Unguided transmission media information ko ek computer se doosre computer tak transmit karne ke liye physical medium ka use nahi karta.",
                "Unguided transmission media wire ya cable ki jagah air ko transmission medium ke roop mein use karta hai, isliye ise “wireless transmission media” bhi kaha jata hai."
              ]}
            ]
          },
          {
            heading: "08. Connectors, Cable Types & Color Coding",
            blocks: [
              { type: "heading", value: "Connectors" },
              { type: "bullets", value: [
                "Connector ek aisa device hai jo cabling ke ek segment ko terminate karta hai.",
                "Connector ek electro-mechanical device hai jiska kaam circuit path ko connect ya disconnect karna hai."
              ]},
              { type: "paragraph", value: "Types of connectors-" },
              { type: "bullets", value: [
                "RJ 11 - telephone wire ko telephone se connect karne ke liye use hota hai.",
                "RJ 45 – twisted pair cable ka use karke devices ko computer network mein connect karne ke liye use hota hai.",
                "Straight Tip & Subscriber Connector – mostly fiber cables mein use hote hain.",
                "BNC connector for Coaxial cable."
              ]},
              { type: "heading", value: "Cable Types and its Uses" },
              { type: "paragraph", value: "Twisted pair copper cable ke 3 different types hote hain-" },
              { type: "bullets", value: [
                "Straight cable",
                "Cross cable",
                "Rollover cable"
              ]},
              { type: "heading", value: "Color Coding Standards" },
              { type: "paragraph", value: "IEEE kuch standardization provide karne mein help karta hai. Phir bhi, abhi tak universally accepted standard ya even most industries mein requirement nahi hai. Mainly three-color coding standards in place-" },
              { type: "bullets", value: [
                "T-568A",
                "T-568B",
                "568B"
              ]},
              { type: "heading", value: "Straight Cable and its Use" },
              { type: "bullets", value: [
                "Ek straight cable un devices ko connect karne ke liye use ki jati hai jinke connector mein different Tx aur Rx pins hote hain.",
                "Example – SW-PC, SW-ROUTER, SW-SERVER, etc."
              ]},
              { type: "heading", value: "Cross Cable and its Use" },
              { type: "bullets", value: [
                "Cross cable un devices ko connect karne ke liye use ki jati hai jinke connector mein same Tx aur Rx pins hote hain.",
                "Example – PC-PC, ROUTER-ROUTER, ROUTER-PC, SW-SW, etc."
              ]},
              { type: "heading", value: "Rollover Cable and its Use" },
              { type: "bullets", value: [
                "Ek rollover cable ka use router ke console port ko computer terminal se connect karne ke liye kiya jata hai."
              ]}
            ]
          },
          {
            heading: "09. Data Link Layer – Layer 2",
            blocks: [
              { type: "heading", value: "Data Link Layer – Layer 2" },
              { type: "bullets", value: [
                "Yeh OSI reference model ki 2nd layer hai.",
                "Yeh common local media par data exchange karne ka means provide karti hai."
              ]},
              { type: "paragraph", value: "Common LAN protocols are-" },
              { type: "bullets", value: [
                "Ethernet"
              ]},
              { type: "paragraph", value: "Common WAN protocols are-" },
              { type: "bullets", value: [
                "HDLC (High-level Data Link Control)",
                "PPP (Point to Point Protocol)",
                "Frame Relay"
              ]},
              { type: "paragraph", value: "Ismein 2 sub-layers hoti hain-" },
              { type: "bullets", value: [
                "Media Access Control (MAC)",
                "Logical Link Control (LLC)"
              ]},
              { type: "heading", value: "Functions of Data Link Layer" },
              { type: "paragraph", value: "Data Link layer ke three main functions hain-" },
              { type: "bullets", value: [
                "Physical Addressing – MAC sub-layer dwara perform kiya jata hai.",
                "Framing - MAC sub-layer dwara perform kiya jata hai.",
                "Error detection - LLC sub-layer dwara perform kiya jata hai."
              ]},
              { type: "heading", value: "Physical Addressing (MAC)" },
              { type: "bullets", value: [
                "MAC sub-layer physical addressing provide karti hai.",
                "Physical addressing ek technique hai jisse source aur destination MAC ka pata lagaya jata hai.",
                "MAC address ko hardware/physical/ethernet/bia address ke naam se bhi jana jata hai.",
                "MAC address 48 bits ya 6 Bytes ka address hota hai jo 12 hexadecimal digits mein expressed hota hai.",
                "MAC ka first half (24 bits) address “OUI – Organization Unique Identifier” kehlata hai. Ise IEEE assign karta hai.",
                "MAC ka second half (24 bits) “Vendor assigned” kehlata hai. Ise us vendor dwara allocate kiya jata hai jisne NIC manufacture kiya hai."
              ]},
              { type: "heading", value: "Framing (MAC)" },
              { type: "bullets", value: [
                "Framing Layer 2 ki process hai jo bits ko bytes aur bytes ko frame mein, aur vice-versa convert karti hai.",
                "Data link layer par data ko Frame kaha jata hai."
              ]},
              { type: "heading", value: "Error Detection (LLC)" },
              { type: "bullets", value: [
                "Logical Link Control, L2 trailer field mein stored Frame Checksum value ka use karke error detecting provide karta hai.",
                "FCS value ko ek mathematical algorithm ka use karke calculate kiya jata hai jise Cyclic Redundancy Check (CRC) kaha jata hai."
              ]},
              { type: "heading", value: "Maximum Transmission Unit (MTU)" },
              { type: "callout", variant: "info", value: "MTU maximum amount of data hai jo ek single frame carry kar sakta hai." },
              { type: "heading", value: "Transmission Types" },
              { type: "bullets", value: [
                "Simplex transmission – one way and one way only. Example – TV broadcasting, Platform announcement, etc.",
                "Half-duplex transmission – Either way but not simultaneously. Example – Ethernet Hubs, Walkie-talkie, etc.",
                "Full-duplex transmission: Both ways at the same time. Example – Two-way street, Ethernet switches."
              ]}
            ]
          },
          {
            heading: "10. Network Layer – Layer 3",
            blocks: [
              { type: "heading", value: "Network Layer – Layer 3" },
              { type: "bullets", value: [
                "Ise TCP/IP protocol stack mein Internet layer ke naam se bhi jana jata hai.",
                "Network layer bilkul postal service ki tarah kaam karti hai. Jaise postal service hamare homes ko unique addressing provide karti hai, waise hi network layer bhi same way mein function karti hai.",
                "Network layer network se connected machines ko ek unique address provide karne mein help karti hai."
              ]},
              { type: "heading", value: "Network Layer Functions" },
              { type: "paragraph", value: "Network/Internet layer ke main functions hain-" },
              { type: "bullets", value: [
                "IP Addressing",
                "Routing",
                "Path Determination"
              ]},
              { type: "heading", value: "IP Addressing" },
              { type: "bullets", value: [
                "IP addressing ek scheme hai jo hume determine karne mein enable karti hai ki source IP kya hai aur destination IP address kya hai.",
                "IP address ek logical address hai jo ek computer network mein machines ko ek-doosre ke saath communicate karne mein enable karta hai."
              ]},
              { type: "heading", value: "Routing" },
              { type: "bullets", value: [
                "Routing destination IP address ke basis par ek network se doosre network tak packet exchange karne ki process hai.",
                "Routing ek Layer 3 process hai."
              ]},
              { type: "heading", value: "Path Determination" },
              { type: "bullets", value: [
                "Yeh destination ke liye ek valid next hop select karne ki process hai."
              ]}
            ]
          },
          {
            heading: "11. Transport Layer – Layer 4 (Part 1: Ports & Connections)",
            blocks: [
              { type: "heading", value: "Transport Layer – Layer 4" },
              { type: "bullets", value: [
                "Yeh do devices ke beech end-to-end connectivity provide karti hai, taaki woh successfully data send aur receive kar saken."
              ]},
              { type: "paragraph", value: "Yeh two types of protocols ka use karti hai-" },
              { type: "bullets", value: [
                "Connection-Oriented protocols: Yeh woh protocols hain jo ek device se doosre device tak guaranteed data delivery provide karte hain. Example – Transmission Control Protocol (TCP).",
                "Connectionless protocols: Yeh woh protocols hain jo ek device se doosre device tak data delivery ki guarantee provide nahi karte. Example – User Datagram Protocol (UDP)."
              ]},
              { type: "heading", value: "Transport Layer Functions" },
              { type: "bullets", value: [
                "Segmentation",
                "Multiplexing",
                "Connection establishment",
                "Windowing",
                "Ordered data transfer",
                "Flow control",
                "Error recovery"
              ]},
              { type: "heading", value: "Segmentation" },
              { type: "bullets", value: [
                "Data ko smaller chunks mein break karna segmentation kehlata hai."
              ]},
              { type: "heading", value: "Multiplexing" },
              { type: "bullets", value: [
                "Multiplexing ek service hai jo ek machine ko multiple logical connections ke liye common physical connection share karne ke enable karti hai.",
                "Yeh TCP aur UDP port numbers ka use karke two different applications ke data ko separate karti hai."
              ]},
              { type: "heading", value: "Port Numbers & Ranges" },
              { type: "bullets", value: [
                "TCP aur UDP protocols information ko upper layers tak pass karne ke liye port numbers ya sockets ka use karte hain.",
                "The Internet Assigned Numbers Authority (IANA) port numbers assign karti hai."
              ]},
              { type: "table", value: [
                ["Category", "Range"],
                ["Well known ports", "0-1023"],
                ["Registered ports", "1024-49151"],
                ["Private ports", "49152-65535"]
              ]},
              { type: "heading", value: "Connection Establishment" },
              { type: "bullets", value: [
                "Connection establishment do devices ke beech kisi bhi data transmission se pehle source port aur destination port determine karne ki process hai.",
                "Connection establishment mein, woh window size bhi determine karte hain jo flow control ke liye use kiya jayega."
              ]},
              { type: "heading", value: "TCP 3 Way Handshake & 4 Way Termination" },
              { type: "bullets", value: [
                "TCP 3 Way Handshake: Data send hone se pehle, TCP ek logical connection establish karta hai.",
                "TCP 4 Way Termination: Jab data transfer complete ho jata hai, connection terminate kar diya jata hai."
              ]}
            ]
          },
          {
            heading: "12. Transport Layer – Layer 4 (Part 2: Flow Control, Windowing & TCP vs UDP)",
            blocks: [
              { type: "heading", value: "Error Recovery" },
              { type: "bullets", value: [
                "TCP reliable data delivery ke liye sequence numbers aur acknowledgment numbers ka use karta hai.",
                "SEQ aur ACK ka use error recovery ke liye bhi kiya jata hai, jab kuch data segments lost ho jate hain."
              ]},
              { type: "heading", value: "Flow Control" },
              { type: "bullets", value: [
                "TCP data ke flow control ke liye Windowing aur Buffering ka use karta hai.",
                "Flow control ensure karta hai ki ye buffers connection jitna data handle kar sakta hai, usse zyada data receive na karein."
              ]},
              { type: "heading", value: "Ordered Data Transfer" },
              { type: "bullets", value: [
                "Receiving device data ko usi sequence mein re-arrange karta hai jis sequence mein woh sender ke paas available tha. Is function ko ordered data transfer kaha jata hai."
              ]},
              { type: "heading", value: "Windowing" },
              { type: "bullets", value: [
                "Windowing TCP mein window size negotiate karne ke liye use ki jane wali technique hai.",
                "Window size ka matlab hai ki receiver se kisi acknowledgment ki expectation ke bina kitne bytes of data send kiye jayenge.",
                "Dusre words mein, yeh specify karta hai ki receiving host ki TCP layer currently kitne bytes of data receive karne ke liye prepared hai.",
                "Har TCP segment mein 3-way handshake se starting karke included hota hai.",
                "TCP ek full-duplex service hai, isliye client aur server apne sizes specify karte hain.",
                "Window size ek constant value nahi hoti. Yeh time to time change hoti rehti hai. Is behavior ko Dynamic Windowing kaha jata hai."
              ]},
              { type: "heading", value: "TCP vs UDP" },
              { type: "table", value: [
                ["TCP", "UDP"],
                ["Reliable delivery", "Unreliable delivery"],
                ["Error recovery", "No error recovery"],
                ["Flow control", "No flow control"],
                ["Congestion control", "No congestion control"],
                ["Ordered delivery", "No ordered delivery"],
                ["Connection establishment", "No handshaking"],
                ["20 Bytes overhead", "8 bytes overhead"]
              ]},
              { type: "heading", value: "UDP Working" },
              { type: "callout", variant: "warning", value: "UDP ke case mein koi connection establishment nahi hota." }
            ]
          },
          {
            heading: "13. Session Layer (Layer 5) & Presentation Layer (Layer 6)",
            blocks: [
              { type: "heading", value: "Session Layer – Layer 5" },
              { type: "bullets", value: [
                "Session layer source aur destination applications ke beech dialogues create aur maintain karne ke liye responsible hoti hai."
              ]},
              { type: "paragraph", value: "Yeh information ke exchange ko handle karti hai:" },
              { type: "bullets", value: [
                "Initiate dialogs",
                "Keep them active",
                "Aisi sessions ko restart karna jo long period tak idle ya disrupted rahi hain."
              ]},
              { type: "heading", value: "Presentation Layer – Layer 6" },
              { type: "bullets", value: [
                "Presentation layer data ko us form mein convert karti hai jise application accept kar sake."
              ]},
              { type: "paragraph", value: "Presentation layer ke three primary functions hain-" },
              { type: "bullets", value: [
                "Encoding and decoding",
                "Compression",
                "Encryption"
              ]}
            ]
          },
          {
            heading: "14. Application Layer – Layer 7 & Protocols",
            blocks: [
              { type: "heading", value: "Application Layer – Layer 7" },
              { type: "bullets", value: [
                "Application layer system par run ho rahe software ko services provide karti hai."
              ]},
              { type: "paragraph", value: "Application layers par use hone wale kuch major protocols hain-" },
              { type: "bullets", value: [
                "DNS, HTTP, HTTPS, DHCP, FTP, SMTP, TELNET, SSH, POP, IMAP, NTP, SNMP"
              ]},
              { type: "heading", value: "Domain Name System (DNS)" },
              { type: "bullets", value: [
                "Ek application layer protocol jo name se IP aur IP se name ke name resolution ke liye use hota hai.",
                "Yeh TCP/UDP port no 53 use karta hai."
              ]},
              { type: "heading", value: "HyperText Transfer Protocol (HTTP)" },
              { type: "bullets", value: [
                "Ek application layer protocol jo insecure manner mein web browsing ke liye use hota hai.",
                "Yeh TCP port no 80 use karta hai."
              ]},
              { type: "heading", value: "Hyper Text Transfer Protocol Secure (HTTPS)" },
              { type: "bullets", value: [
                "Ek application layer protocol jo secure manner mein web browsing ke liye use hota hai.",
                "Yeh TCP port no 443 use karta hai."
              ]},
              { type: "heading", value: "Dynamic Host Configuration Protocol (DHCP)" },
              { type: "bullets", value: [
                "Ek application layer protocol jo client machines ko dynamically IP address, subnet mask, default gateway, DNS server IP address, etc. provide karta hai.",
                "Yeh UDP port no 67,68 use karta hai."
              ]},
              { type: "heading", value: "File Transfer Protocol (FTP)" },
              { type: "bullets", value: [
                "Yeh ek application layer protocol hai jo files ko send aur receive karne ke liye use hota hai.",
                "Yeh TCP port no 20 (data) / 21 (control) use karta hai."
              ]},
              { type: "heading", value: "Trivial File Transfer Protocol (TFTP)" },
              { type: "bullets", value: [
                "Ek application layer protocol jo file server se files ko unreliably send aur receive karne ke liye use hota hai.",
                "Yeh UDP port no 69 use karta hai."
              ]},
              { type: "heading", value: "Simple Mail Transfer Protocol (SMTP)" },
              { type: "bullets", value: [
                "Ek application layer protocol jo mail servers ke beech mails send karne ke liye use hota hai.",
                "Yeh TCP port no 25 use karta hai."
              ]},
              { type: "heading", value: "Post Office Protocol (POP)" },
              { type: "bullets", value: [
                "Ek application layer protocol jo email clients dwara email servers se mail receive karne ke liye use hota hai.",
                "Yeh TCP port no 109/110 use karta hai."
              ]},
              { type: "heading", value: "Internet Message Access Protocol (IMAP)" },
              { type: "bullets", value: [
                "Ek application layer protocol jo POP protocol ka replacement hai.",
                "Yeh TCP port no 143 use karta hai."
              ]},
              { type: "heading", value: "Telnet" },
              { type: "bullets", value: [
                "Ek application layer protocol jo CLI-based devices ka remote access insecure way mein obtain karne ke liye use hota hai.",
                "Yeh TCP port no 23 use karta hai."
              ]},
              { type: "heading", value: "Secure Shell (SSH)" },
              { type: "bullets", value: [
                "Ek application layer protocol jo CLI based devices ka remote access securely obtain karne ke liye use hota hai.",
                "Yeh TCP port no 22 use karta hai."
              ]},
              { type: "heading", value: "Network Time Protocol (NTP)" },
              { type: "bullets", value: [
                "Ek application layer protocol jo routers, switches, etc. jaise network devices ke beech clock ko sync karne ke liye use hota hai.",
                "Yeh UDP port no 123 use karta hai."
              ]},
              { type: "heading", value: "Simple Network Management Protocol (SNMP)" },
              { type: "bullets", value: [
                "Yeh network management ke liye ek popular protocol hai.",
                "Yeh UDP port no 161,162 use karta hai.",
                "SNMPv3 ke case mein, yeh UDP Port no 10161,10162 use karta hai."
              ]},
              { type: "simulation", simType: "packet-flow-sim", scenario: "tcp-handshake", value: "Interactive TCP 3-Way Handshake & Protocol State Simulator" }
            ]
          }
        ],
        english: [
          {
            heading: "01. History of Networking Models",
            blocks: [
              { type: "heading", value: "History of Networking Models" },
              { type: "bullets", value: [
                "When networking was first introduced to the world, a few major vendors were using proprietary models.",
                "For example, DEC's (Digital Equipment Corporation) DECnet solution and IBM's SNA (Systems Network Architecture) model, which meant they only worked for proprietary systems.",
                "Vendor interoperability was a major issue.",
                "To solve this issue, the International Organization for Standardization (ISO) developed the OSI (Open Systems Interconnection) reference model.",
                "In addition to the OSI model, the US Department of Defense (DoD) also developed the TCP/IP protocol stack.",
                "The OSI model is a reference model, whereas the TCP/IP model is an actual implementation that we use to transmit data over the Internet."
              ]}
            ]
          },
          {
            heading: "02. OSI Model",
            blocks: [
              { type: "heading", value: "Open Systems Interconnection (OSI)" },
              { type: "bullets", value: [
                "The full form of OSI is Open Systems Interconnection.",
                "It was developed by ISO in the late 1980s.",
                "It consists of 7 layers."
              ]},
              { type: "heading", value: "Software Layers" },
              { type: "bullets", value: [
                "Application Layer",
                "Presentation Layer",
                "Session Layer"
              ]},
              { type: "heading", value: "Transport Layer" },
              { type: "callout", variant: "info", value: "Transport Layer — Heart of OSI" },
              { type: "heading", value: "Hardware Layers" },
              { type: "bullets", value: [
                "Network Layer",
                "Data Link Layer",
                "Physical Layer"
              ]}
            ]
          },
          {
            heading: "03. TCP/IP Model",
            blocks: [
              { type: "heading", value: "TCP/IP Network Model" },
              { type: "bullets", value: [
                "The TCP/IP network model takes its name from two major protocols: Transmission Control Protocol (TCP) and Internet Protocol (IP)."
              ]},
              { type: "heading", value: "TCP/IP (Old & New) vs OSI Model" },
              { type: "table", value: [
                ["4-Layer TCP/IP", "5-Layer TCP/IP", "OSI Model"],
                ["4. Application Layer", "5. Application Layer", "7. Application Layer"],
                ["—", "—", "6. Presentation Layer"],
                ["—", "—", "5. Session Layer"],
                ["3. Transport Layer", "4. Transport Layer", "4. Transport Layer"],
                ["2. Internet Layer", "3. Network Layer", "3. Network Layer"],
                ["1. Link", "2. Data Link Layer", "2. Data Link Layer"],
                ["—", "1. Physical Layer", "1. Physical Layer"]
              ]}
            ]
          },
          {
            heading: "04. Benefits of Layered Approach & PDU",
            blocks: [
              { type: "heading", value: "Benefits of Layered Approach" },
              { type: "bullets", value: [
                "Prevents changes in one layer from affecting other layers above and below it.",
                "Provides a common language to describe networking functions and capabilities.",
                "Easier to understand."
              ]},
              { type: "heading", value: "Same Layer vs Adjacent Layer Interaction" },
              { type: "bullets", value: [
                "Same-layer interaction occurs between different computers when two computers communicate. For example, the sender's network layer interacts with the receiver's network layer.",
                "Adjacent-layer interaction occurs within the same computer when data is passed from one layer to another (upper to lower and vice-versa) in the OSI or TCP/IP model."
              ]},
              { type: "heading", value: "PDU – Protocol Data Unit" },
              { type: "paragraph", value: "The bits along with the appropriate header and trailer at a particular layer are called a Protocol Data Unit (PDU)." },
              { type: "table", value: [
                ["Layer", "Protocol Data Unit (PDU)"],
                ["Application", "Data"],
                ["Transport", "Segment"],
                ["Network", "Packet or Datagram"],
                ["Data Link", "Frame"],
                ["Physical", "Bits"]
              ]},
              { type: "callout", variant: "info", value: "LH – Link Header | LT – Link Trailer" }
            ]
          },
          {
            heading: "05. Physical Layer (Layer 1) & Topologies",
            blocks: [
              { type: "heading", value: "Physical Layer – Layer 1" },
              { type: "bullets", value: [
                "This is the first layer of the OSI model.",
                "It consists of topology and hardware."
              ]},
              { type: "paragraph", value: "Hardware components:" },
              { type: "bullets", value: [
                "Transmission media: Guided - cables | Unguided – wireless",
                "Connectors",
                "NIC"
              ]},
              { type: "paragraph", value: "Network topology refers to how different devices on your network are physically or logically arranged with respect to each other. Some common topologies are:" },
              { type: "bullets", value: [
                "Bus topology",
                "Star topology",
                "Ring topology",
                "Mesh topology"
              ]},
              { type: "heading", value: "Types of Topologies" },
              { type: "bullets", value: [
                "Bus topology: Nodes are connected to a single cable that runs in a single direction from one end of the network to the other.",
                "Star topology: Every node on the network is directly connected to a central hub via coaxial, twisted-pair, or fiber-optic cable. Acting like a server, this central node manages data transmission.",
                "Ring topology: Nodes are arranged in a circle (or ring). Data can travel through the ring network in either one direction or both directions, with each device having exactly two neighbors.",
                "Mesh topology: Mesh topology is an elaborate structure of point-to-point connections where nodes are interconnected. Mesh networks can be full or partial mesh.",
                "Tree topology: Tree topology has a parent-child hierarchy for how nodes are connected. The central node functions as a trunk for the network, with nodes extending outward in a branch-like fashion."
              ]},
              { type: "heading", value: "Physical Layer Functions" },
              { type: "bullets", value: [
                "The physical layer is the lowest layer of the OSI reference model.",
                "It sends and receives bits over the medium from one computer to another.",
                "It uses electric current and light modulation to place bits onto the medium.",
                "This layer is not concerned with the meaning of the bits and deals with the setup of the physical network connection as well as the transmission and reception of signals."
              ]}
            ]
          },
          {
            heading: "06. Connection Media – Copper & Coaxial",
            blocks: [
              { type: "heading", value: "Connection Media" },
              { type: "bullets", value: [
                "When data needs to be shared between devices, we use a medium to interconnect those devices.",
                "The medium is also called media, channel, path, cable, etc.",
                "Types of media: Guided (wired) | Unguided (wireless)"
              ]},
              { type: "table", value: [
                ["Guided Media (Wired)", "Unguided Media (Wireless)"],
                ["Twisted Pair Cable", "Radio Wave"],
                ["Coaxial Cable", "Microwaves"],
                ["Optical Fiber Cable", "Infrared"]
              ]},
              { type: "heading", value: "Guided Media – Twisted Pair Cable" },
              { type: "bullets", value: [
                "A twisted pair cable contains 4 pairs of insulated copper wires twisted around each other and running in parallel.",
                "The pairs are twisted to provide protection against crosstalk, which is noise generated by adjacent pairs.",
                "It is used in telephone communications and most modern Ethernet networks."
              ]},
              { type: "heading", value: "Unshielded Twisted Pair (UTP)" },
              { type: "bullets", value: [
                "UTP cable is composed of 4 pairs of wires. Each of the 8 individual copper wires in a UTP cable is covered by an insulating material."
              ]},
              { type: "heading", value: "Shielded Twisted Pair (STP)" },
              { type: "bullets", value: [
                "STP cable is composed of 4 pairs of wires. Each pair of wires is wrapped in metallic foil, and then all four pairs are wrapped in an overall metallic braid or foil."
              ]},
              { type: "heading", value: "Coaxial Cable" },
              { type: "bullets", value: [
                "Coaxial cables, commonly known as coax, are copper cables with metal shielding designed to provide immunity against noise."
              ]},
              { type: "paragraph", value: "Uses:" },
              { type: "bullets", value: [
                "In analog telephone networks.",
                "In cable TV networks.",
                "In MAN."
              ]},
              { type: "callout", variant: "info", value: "Coaxial Layers: Protective Plastic Cover → Braided Outer Conductor → Inner Insulator → Inner Conducting Core" }
            ]
          },
          {
            heading: "07. Optical Fiber & Unguided Media",
            blocks: [
              { type: "heading", value: "Optical Fiber Cable" },
              { type: "bullets", value: [
                "Optical fiber is a very thin strand of pure glass that acts as a waveguide for light over long distances."
              ]},
              { type: "paragraph", value: "A fiber optic cable is composed of two layers of glass:" },
              { type: "bullets", value: [
                "The core, which carries the actual light signal.",
                "The cladding, which is a layer of glass surrounding the core."
              ]},
              { type: "paragraph", value: "Types of fiber media:" },
              { type: "bullets", value: [
                "Single-mode fiber",
                "Multimode fiber"
              ]},
              { type: "heading", value: "Single-Mode vs Multimode" },
              { type: "heading", value: "Single-Mode" },
              { type: "bullets", value: [
                "Carries light pulses along a single path.",
                "Uses a Laser as the light source.",
                "Higher installation cost.",
                "Lower loss and higher bandwidth.",
                "Covers 60km+ distance.",
                "Suitable for – WAN, MAN, CAN networks."
              ]},
              { type: "heading", value: "Multimode" },
              { type: "bullets", value: [
                "Light waves travel at different angles.",
                "Uses an LED as the light source.",
                "Lower installation cost.",
                "Higher loss and lower bandwidth.",
                "Distance up to 2km.",
                "Suitable for – LAN, SAN, Datacenter networks."
              ]},
              { type: "heading", value: "Unguided Media" },
              { type: "bullets", value: [
                "Unguided transmission media does not use a physical medium to transmit information from one computer to another.",
                "Unguided transmission media uses air instead of wire or cable as the transmission medium, which is why it is also called “wireless transmission media”."
              ]}
            ]
          },
          {
            heading: "08. Connectors, Cable Types & Color Coding",
            blocks: [
              { type: "heading", value: "Connectors" },
              { type: "bullets", value: [
                "A connector is a device that terminates a segment of cabling.",
                "A connector is an electro-mechanical device whose job is to connect or disconnect a circuit path."
              ]},
              { type: "paragraph", value: "Types of connectors:" },
              { type: "bullets", value: [
                "RJ 11 - used to connect a telephone wire to a telephone.",
                "RJ 45 – used to connect devices in a computer network using twisted pair cable.",
                "Straight Tip & Subscriber Connector – mostly used in fiber cables.",
                "BNC connector for Coaxial cable."
              ]},
              { type: "heading", value: "Cable Types and its Uses" },
              { type: "paragraph", value: "There are 3 different types of twisted pair copper cables:" },
              { type: "bullets", value: [
                "Straight cable",
                "Cross cable",
                "Rollover cable"
              ]},
              { type: "heading", value: "Color Coding Standards" },
              { type: "paragraph", value: "IEEE helps provide some standardization. Even so, there is still no universally accepted standard or requirement across most industries. Mainly three color coding standards are in place:" },
              { type: "bullets", value: [
                "T-568A",
                "T-568B",
                "568B"
              ]},
              { type: "heading", value: "Straight Cable and its Use" },
              { type: "bullets", value: [
                "A straight cable is used to connect devices that have different Tx and Rx pins in their connectors.",
                "Example – SW-PC, SW-ROUTER, SW-SERVER, etc."
              ]},
              { type: "heading", value: "Cross Cable and its Use" },
              { type: "bullets", value: [
                "A cross cable is used to connect devices that have the same Tx and Rx pins in their connectors.",
                "Example – PC-PC, ROUTER-ROUTER, ROUTER-PC, SW-SW, etc."
              ]},
              { type: "heading", value: "Rollover Cable and its Use" },
              { type: "bullets", value: [
                "A rollover cable is used to connect a router's console port to a computer terminal."
              ]}
            ]
          },
          {
            heading: "09. Data Link Layer – Layer 2",
            blocks: [
              { type: "heading", value: "Data Link Layer – Layer 2" },
              { type: "bullets", value: [
                "This is the 2nd layer of the OSI reference model.",
                "It provides the means to exchange data over common local media."
              ]},
              { type: "paragraph", value: "Common LAN protocols are:" },
              { type: "bullets", value: [
                "Ethernet"
              ]},
              { type: "paragraph", value: "Common WAN protocols are:" },
              { type: "bullets", value: [
                "HDLC (High-level Data Link Control)",
                "PPP (Point to Point Protocol)",
                "Frame Relay"
              ]},
              { type: "paragraph", value: "It consists of 2 sub-layers:" },
              { type: "bullets", value: [
                "Media Access Control (MAC)",
                "Logical Link Control (LLC)"
              ]},
              { type: "heading", value: "Functions of Data Link Layer" },
              { type: "paragraph", value: "The three main functions of the Data Link layer are:" },
              { type: "bullets", value: [
                "Physical Addressing – performed by the MAC sub-layer.",
                "Framing – performed by the MAC sub-layer.",
                "Error detection – performed by the LLC sub-layer."
              ]},
              { type: "heading", value: "Physical Addressing (MAC)" },
              { type: "bullets", value: [
                "The MAC sub-layer provides physical addressing.",
                "Physical addressing is a technique used to identify the source and destination MAC addresses.",
                "A MAC address is also known as a hardware, physical, Ethernet, or BIA (burned-in) address.",
                "A MAC address is a 48-bit or 6-Byte address expressed as 12 hexadecimal digits.",
                "The first half (24 bits) of a MAC address is called the “OUI – Organizationally Unique Identifier”. It is assigned by the IEEE.",
                "The second half (24 bits) is “Vendor assigned”. It is allocated by the vendor that manufactured the NIC."
              ]},
              { type: "heading", value: "Framing (MAC)" },
              { type: "bullets", value: [
                "Framing is the Layer 2 process that converts bits into bytes and bytes into frames, and vice-versa.",
                "At the Data Link layer, data is called a Frame."
              ]},
              { type: "heading", value: "Error Detection (LLC)" },
              { type: "bullets", value: [
                "Logical Link Control provides error detection using the Frame Check Sequence (FCS) value stored in the L2 trailer field.",
                "The FCS value is calculated using a mathematical algorithm called Cyclic Redundancy Check (CRC)."
              ]},
              { type: "heading", value: "Maximum Transmission Unit (MTU)" },
              { type: "callout", variant: "info", value: "MTU is the maximum amount of data that a single frame can carry." },
              { type: "heading", value: "Transmission Types" },
              { type: "bullets", value: [
                "Simplex transmission – one way and one way only. Example – TV broadcasting, Platform announcement, etc.",
                "Half-duplex transmission – Either way, but not simultaneously. Example – Ethernet Hubs, Walkie-talkie, etc.",
                "Full-duplex transmission – Both ways at the same time. Example – Two-way street, Ethernet switches."
              ]}
            ]
          },
          {
            heading: "10. Network Layer – Layer 3",
            blocks: [
              { type: "heading", value: "Network Layer – Layer 3" },
              { type: "bullets", value: [
                "It is also known as the Internet layer in the TCP/IP protocol stack.",
                "The Network layer works just like the postal service. Just as the postal service provides unique addressing to our homes, the network layer functions in the same way.",
                "The Network layer helps provide a unique address to machines connected to the network."
              ]},
              { type: "heading", value: "Network Layer Functions" },
              { type: "paragraph", value: "The main functions of the Network/Internet layer are:" },
              { type: "bullets", value: [
                "IP Addressing",
                "Routing",
                "Path Determination"
              ]},
              { type: "heading", value: "IP Addressing" },
              { type: "bullets", value: [
                "IP addressing is a scheme that enables us to determine the source IP address and the destination IP address.",
                "An IP address is a logical address that enables machines in a computer network to communicate with each other."
              ]},
              { type: "heading", value: "Routing" },
              { type: "bullets", value: [
                "Routing is the process of exchanging packets from one network to another based on the destination IP address.",
                "Routing is a Layer 3 process."
              ]},
              { type: "heading", value: "Path Determination" },
              { type: "bullets", value: [
                "It is the process of selecting a valid next hop for the destination."
              ]}
            ]
          },
          {
            heading: "11. Transport Layer – Layer 4 (Part 1: Ports & Connections)",
            blocks: [
              { type: "heading", value: "Transport Layer – Layer 4" },
              { type: "bullets", value: [
                "It provides end-to-end connectivity between two devices so they can successfully send and receive data."
              ]},
              { type: "paragraph", value: "It uses two types of protocols:" },
              { type: "bullets", value: [
                "Connection-Oriented protocols: Protocols that provide guaranteed data delivery from one device to another. Example – Transmission Control Protocol (TCP).",
                "Connectionless protocols: Protocols that do not guarantee data delivery from one device to another. Example – User Datagram Protocol (UDP)."
              ]},
              { type: "heading", value: "Transport Layer Functions" },
              { type: "bullets", value: [
                "Segmentation",
                "Multiplexing",
                "Connection establishment",
                "Windowing",
                "Ordered data transfer",
                "Flow control",
                "Error recovery"
              ]},
              { type: "heading", value: "Segmentation" },
              { type: "bullets", value: [
                "Breaking data into smaller chunks is called segmentation."
              ]},
              { type: "heading", value: "Multiplexing" },
              { type: "bullets", value: [
                "Multiplexing is a service that enables a machine to share a common physical connection for multiple logical connections.",
                "It separates data from two different applications using TCP and UDP port numbers."
              ]},
              { type: "heading", value: "Port Numbers & Ranges" },
              { type: "bullets", value: [
                "TCP and UDP protocols use port numbers or sockets to pass information to upper layers.",
                "The Internet Assigned Numbers Authority (IANA) assigns port numbers."
              ]},
              { type: "table", value: [
                ["Category", "Range"],
                ["Well known ports", "0-1023"],
                ["Registered ports", "1024-49151"],
                ["Private ports", "49152-65535"]
              ]},
              { type: "heading", value: "Connection Establishment" },
              { type: "bullets", value: [
                "Connection establishment is the process of determining the source port and destination port before any data transmission between two devices.",
                "During connection establishment, they also determine the window size that will be used for flow control."
              ]},
              { type: "heading", value: "TCP 3 Way Handshake & 4 Way Termination" },
              { type: "bullets", value: [
                "TCP 3 Way Handshake: Before data is sent, TCP establishes a logical connection.",
                "TCP 4 Way Termination: When data transfer is complete, the connection is terminated."
              ]}
            ]
          },
          {
            heading: "12. Transport Layer – Layer 4 (Part 2: Flow Control, Windowing & TCP vs UDP)",
            blocks: [
              { type: "heading", value: "Error Recovery" },
              { type: "bullets", value: [
                "TCP uses sequence numbers and acknowledgment numbers for reliable data delivery.",
                "SEQ and ACK are also used for error recovery when some data segments are lost."
              ]},
              { type: "heading", value: "Flow Control" },
              { type: "bullets", value: [
                "TCP uses Windowing and Buffering for data flow control.",
                "Flow control ensures that these buffers do not receive more data than the connection can handle."
              ]},
              { type: "heading", value: "Ordered Data Transfer" },
              { type: "bullets", value: [
                "The receiving device re-arranges data into the exact sequence in which it was available at the sender. This function is called ordered data transfer."
              ]},
              { type: "heading", value: "Windowing" },
              { type: "bullets", value: [
                "Windowing is the technique used in TCP to negotiate the window size.",
                "Window size means how many bytes of data will be sent without expecting an acknowledgment from the receiver.",
                "In other words, it specifies how many bytes of data the receiving host's TCP layer is currently prepared to receive.",
                "It is included in every TCP segment starting from the 3-way handshake.",
                "TCP is a full-duplex service, so both client and server specify their own window sizes.",
                "Window size is not a constant value. It changes from time to time. This behavior is called Dynamic Windowing."
              ]},
              { type: "heading", value: "TCP vs UDP" },
              { type: "table", value: [
                ["TCP", "UDP"],
                ["Reliable delivery", "Unreliable delivery"],
                ["Error recovery", "No error recovery"],
                ["Flow control", "No flow control"],
                ["Congestion control", "No congestion control"],
                ["Ordered delivery", "No ordered delivery"],
                ["Connection establishment", "No handshaking"],
                ["20 Bytes overhead", "8 bytes overhead"]
              ]},
              { type: "heading", value: "UDP Working" },
              { type: "callout", variant: "warning", value: "In the case of UDP, there is no connection establishment." }
            ]
          },
          {
            heading: "13. Session Layer (Layer 5) & Presentation Layer (Layer 6)",
            blocks: [
              { type: "heading", value: "Session Layer – Layer 5" },
              { type: "bullets", value: [
                "The Session layer is responsible for creating and maintaining dialogues between source and destination applications."
              ]},
              { type: "paragraph", value: "It handles the exchange of information to:" },
              { type: "bullets", value: [
                "Initiate dialogs",
                "Keep them active",
                "Restart sessions that have been idle or disrupted for a long period."
              ]},
              { type: "heading", value: "Presentation Layer – Layer 6" },
              { type: "bullets", value: [
                "The Presentation layer converts data into a form that the application can accept."
              ]},
              { type: "paragraph", value: "The three primary functions of the Presentation layer are:" },
              { type: "bullets", value: [
                "Encoding and decoding",
                "Compression",
                "Encryption"
              ]}
            ]
          },
          {
            heading: "14. Application Layer – Layer 7 & Protocols",
            blocks: [
              { type: "heading", value: "Application Layer – Layer 7" },
              { type: "bullets", value: [
                "The Application layer provides services to the software running on a system."
              ]},
              { type: "paragraph", value: "Some major protocols used at the Application layer are:" },
              { type: "bullets", value: [
                "DNS, HTTP, HTTPS, DHCP, FTP, SMTP, TELNET, SSH, POP, IMAP, NTP, SNMP"
              ]},
              { type: "heading", value: "Domain Name System (DNS)" },
              { type: "bullets", value: [
                "An application layer protocol used for name resolution from name to IP and IP to name.",
                "It uses TCP/UDP port no 53."
              ]},
              { type: "heading", value: "HyperText Transfer Protocol (HTTP)" },
              { type: "bullets", value: [
                "An application layer protocol used for web browsing in an insecure manner.",
                "It uses TCP port no 80."
              ]},
              { type: "heading", value: "Hyper Text Transfer Protocol Secure (HTTPS)" },
              { type: "bullets", value: [
                "An application layer protocol used for web browsing in a secure manner.",
                "It uses TCP port no 443."
              ]},
              { type: "heading", value: "Dynamic Host Configuration Protocol (DHCP)" },
              { type: "bullets", value: [
                "An application layer protocol that dynamically provides client machines with an IP address, subnet mask, default gateway, DNS server IP address, etc.",
                "It uses UDP port no 67, 68."
              ]},
              { type: "heading", value: "File Transfer Protocol (FTP)" },
              { type: "bullets", value: [
                "An application layer protocol used to send and receive files.",
                "It uses TCP port no 20 (data) / 21 (control)."
              ]},
              { type: "heading", value: "Trivial File Transfer Protocol (TFTP)" },
              { type: "bullets", value: [
                "An application layer protocol used to unreliably send and receive files from a file server.",
                "It uses UDP port no 69."
              ]},
              { type: "heading", value: "Simple Mail Transfer Protocol (SMTP)" },
              { type: "bullets", value: [
                "An application layer protocol used to send emails between mail servers.",
                "It uses TCP port no 25."
              ]},
              { type: "heading", value: "Post Office Protocol (POP)" },
              { type: "bullets", value: [
                "An application layer protocol used by email clients to receive mail from email servers.",
                "It uses TCP port no 109/110."
              ]},
              { type: "heading", value: "Internet Message Access Protocol (IMAP)" },
              { type: "bullets", value: [
                "An application layer protocol that is a replacement for the POP protocol.",
                "It uses TCP port no 143."
              ]},
              { type: "heading", value: "Telnet" },
              { type: "bullets", value: [
                "An application layer protocol used to obtain remote access to CLI-based devices in an insecure way.",
                "It uses TCP port no 23."
              ]},
              { type: "heading", value: "Secure Shell (SSH)" },
              { type: "bullets", value: [
                "An application layer protocol used to securely obtain remote access to CLI-based devices.",
                "It uses TCP port no 22."
              ]},
              { type: "heading", value: "Network Time Protocol (NTP)" },
              { type: "bullets", value: [
                "An application layer protocol used to synchronize clocks across network devices such as routers, switches, etc.",
                "It uses UDP port no 123."
              ]},
              { type: "heading", value: "Simple Network Management Protocol (SNMP)" },
              { type: "bullets", value: [
                "A popular protocol for network management.",
                "It uses UDP port no 161, 162.",
                "In the case of SNMPv3, it uses UDP port no 10161, 10162."
              ]},
              { type: "simulation", simType: "packet-flow-sim", scenario: "tcp-handshake", value: "Interactive TCP 3-Way Handshake & Protocol State Simulator" }
            ]
          }
        ]
      }
    },
    {
      id: "cmd-basics",
      title: {
        hinglish: "Command Line Basics in Hinglish: Ek Quick Guide",
        english: "Command Line Basics: A Quick Guide for Developers"
      },
      excerpt: {
        hinglish: "Command line ek text-based interface hai jo aapke computer ke operating system ke liye hota hai. Keyboard se commands chalana seekhein.",
        english: "The command line is a text-based interface for your computer's operating system. Learn how to run commands directly from your keyboard."
      },
      meta: {
        author: "Habib",
        publishedAt: "Oct 15, 2023",
        readTime: "10 min read",
        category: "Tutorials",
        tags: ["CLI", "Systems", "Basics"],
        likes: 85,
        views: 920
      },
      featured: false,
      content: {
        hinglish: [
          {
            heading: "Command Line Kya Hai?",
            text: "Command line ek text-based interface hai jo aapke computer ke operating system ke liye hota hai. Yahan aap keyboard ka use karke commands chalate ho jo aapke computer par alag-alag kaam karte hain, jaise navigation karna aur files ko move karna!",
            code: "$ pwd\n/Users/abubakar-habib"
          },
          {
            heading: "Pehli Command: echo",
            text: "Pehli command jo aap use karoge wo hai echo command. Ye command line ka 'print statement' jaisa hota hai kyunki ye jo bhi aap echo ke baad type karte hain use print karta hai."
          }
        ],
        english: [
          {
            heading: "What is the Command Line?",
            text: "The command line is a text-based interface for your computer's operating system. Here, you use the keyboard to run commands that perform various tasks on your computer, such as navigation and moving files!",
            code: "$ pwd\n/Users/abubakar-habib"
          },
          {
            heading: "Your First Command: echo",
            text: "The first command you'll use is the echo command. It's like the 'print statement' of the command line because it prints whatever you type after the echo keyword."
          }
        ]
      }
    },
    {
      id: "cmd-expansion",
      title: {
        hinglish: "Command Line Essentials: Terminal Foundations",
        english: "Command Line Essentials: Terminal Foundations"
      },
      excerpt: {
        hinglish: "Command line interface (CLI) ke basics se lekar advanced manipulation tak. Filesystem navigate karna aur files manage karna seekhein.",
        english: "From CLI basics to advanced file manipulation. Learn to navigate the filesystem and manage files like a pro."
      },
      meta: {
        author: "Habib",
        publishedAt: "Oct 20, 2023",
        readTime: "25 min read",
        category: "Tutorials",
        tags: ["CLI", "Terminal", "Bash", "Systems"],
        likes: 124,
        views: 1420
      },
      featured: true,
      content: {
        hinglish: [
           {
            
  heading: "01. In The Beginning...",
  blocks: [
    { type: "heading", value: "A Brief History" },
    { type: "paragraph", value: "Welcome to the first chapter of the Command Line course! 🖥️" },
    { type: "paragraph", value: "Command line ek text-based interface hai jo aapke computer ke operating system ke liye hota hai. Yahan aap keyboard ka use karke commands chalate ho jo aapke computer par alag-alag kaam karte hain, jaise navigation karna aur files aur folders ko move karna!" },
    { type: "paragraph", value: "1970s se, command line interface (CLI) humein apne computer systems ke sath interact karne ki suvidha deti aa rahi hai via keyboard pe type ki gayi commands ke through. Jabki graphical user interfaces (GUI) 80s aur 90s me mainstream ho gayi thi, command line developer community ke andar aaj bhi popular hai." },
    { type: "heading", value: "Aapke computer par, command line icon aisa dikhta hai:" },
    { type: "image", src: "https://user7921.na.imgto.link/public/20260414/chatgpt-image-apr-14-2026-08-29-53-pm-1.avif", alt: "Command line icons for macOS and Windows" },
    { type: "bullets", value: [
      "Mac: Command line ko Terminal ke naam se jaana jata hai.",
      "Windows: Isay Command Prompt (ya \"CMD\" short me) kaha jata hai."
    ]},
    { type: "heading", value: "Aaj bhi, command line par kaam karne ke kuch advantages hain GUI applications ke mukable:" },
    { type: "bullets", value: [
      "Common tasks ko automate karna sirf 1 ya 2 commands se ho sakta hai.",
      "Ye computer ki processing power kam use karti hai.",
      "Specific resources (jaise files aur folders) ko target karna easier hota hai."
    ]},
    { type: "paragraph", value: "Aur aap movies ke hacker jaise feel karte hain! 😎" },
    { type: "paragraph", value: "Is chapter me, hum apne machine par command line ko navigate karna seekhenge." },
    { type: "heading", value: "Instructions" },
    { type: "paragraph", value: "Chalo ek quick demo karte hain command line ka apna introduction dekar!" },
    { type: "bullets", value: [
      "Mac users: Command line ko access karne ke liye, Command + Space se Spotlight on karke \"Terminal\" search karein.",
      "Windows users: Aapko Git Bash download karna padega taaki is mein use ki gayi commands ko use kar sakein. Download here: https://git-scm.com/downloads"
    ]},
    { type: "paragraph", value: "Note: Windows par Git Bash use karte samay, hamesha forward slash / character ka use karein." },
    { type: "paragraph", value: "Pehli command jo aap use karoge wo hai echo command. Ye command line ka \"print statement\" jaisa hota hai kyunki ye jo bhi aap echo ke baad type karte hain use print karta hai." },
    { type: "code", value: "$ echo Hi! My name is ..." },
    { type: "paragraph", value: "Note: $ prompt symbol type mat karein. Ye sirf indicate karta hai ki kaunsa line type kiya gaya hai aur kaunsa output hai." },
    { type: "paragraph", value: "... ko apne naam se replace karein aur Enter press karein aur dekhein command line aapka naam print karegi!" },
    { type: "paragraph", value: "Bonus: Agar aap Mac par hain, to ek special text-to-speech say command bhi hai. Kuch aise run karke dekhein:" },
    { type: "code", value: "$ say Hi! My name is ..." },
    { type: "paragraph", value: "Aur aapka computer literally aapse baat karega speakers ke through! 🤯" }
  ]
},
{
  heading: "02. Filesystem",
  blocks: [
    { type: "paragraph", value: "Directories Aapka computer essentially ek filesystem hai jo folders aur files se bana hota hai:"},
    { type: "image", src: "https://user7921.na.imgto.link/public/20260414/cli-directory-structure-and-commands-guide.avif", alt: "cli-directory-structure-and-commands-guide" },    
     { type: "paragraph", value: "Command line ke context me, hum folders ko directories ke roop me refer karte hain."},
     { type: "paragraph", value: "Kisi bhi diye gaye directory ke andar ye ho sakta hai:"},
     { type: "bullets", value: [
      "Aur directories (jo subdirectories ke roop me bhi jaane jaate hain).",
      "Files jo content ke saath hote hain (text, image, ya video files)."
    ]},
    { type: "heading", value: "Print Working Directory: pwd" },
    { type: "paragraph", value: "Aapke computer ka filesystem pehle me intimidating ho sakta hai, aur aasani se lost ho jaana possible hai."},
    { type: "paragraph", value: " Working directory wo jagah hai jahaan aap command line pe currently hain."},
    { type: "paragraph", value: "Yahaan pwd command ka use aata hai; ye \"print working directory\" ka short hai. "},
    { type: "code", value: "$ pwd/Users/dwight-schrute..." },
    { type: "paragraph", value: "Iska matlab hai ki hum currently /Users/dwight-schrute pe working directory me hain, jo root Users folder ke andar ek dwight-schrute folder hai."},
    { type: "heading", value: "Instructions" },
    { type: "paragraph", value: "Chaliye dekhte hain ki hamare filesystem me default working directory kya hai! 📂"},
    { type: "paragraph", value: "Command line ko open karne ke baad, pwd ka use karke current working directory ko print karein."},
    { type: "paragraph", value: "Abhi command line me working directory kya hai?"}
  ]
},
{
  heading: "03. Moving Day",
  blocks: [
    { type: "heading", value: "Change Directory: cd" },
    { type: "paragraph", value: "Ab hum command line ko kaise open karna hai aur apni computer ke filesystem me hum kis directory pe hain, yeh dekhna seekh gaye hain." },
    { type: "paragraph", value: "Par hum actually filesystem me navigate kaise karte hain command line ke through? Hum yeh cd (change directory) command ke saath karte hain!" },
    { type: "code", value: "$ cd directory-name" },
    { type: "paragraph", value: "directory-name wo directory hai jisme hum change karna chahte hain (yeh naya current directory ban jata hai)." },
    { type: "paragraph", value: "Maan lo aapka username dwight-schrute hai aur aap currently us directory me hain:" },
    { type: "code", value: "$ pwd\n/Users/dwight-schrute/" },
    { type: "paragraph", value: "Aapka username bhi ek directory hai jo aur directories ko contain karti hai, including aapke computer ka desktop! Hum cd command ka use karke us Desktop directory me move kar sakte hain:" },
    { type: "code", value: "$ cd Desktop\n$ pwd\n/Users/dwight-schrute/Desktop" },

    { type: "heading", value: "List Content: ls" },
    { type: "paragraph", value: "Par rukko, aap kaise hamesha jaan sakte hain ki jo aap cd ke next type kar rahe hain wo ek valid directory name hai? Ek command hai jo hamare current directory ke neeche sabhi sub-directories ko list out karti hai!" },
    { type: "paragraph", value: "Hum ls list command ka use kar sakte hain taaki sabhi directories aur files jo hamare current working directory ke directly neeche exist karte hain, unhe dikhaya ja sake. Maan lo hum dwight-schrute directory me hain:" },
    { type: "code", value: "$ ls\nDesktop\nDocuments\nImages\nscript.js\ndundie-awards.txt" },
    { type: "paragraph", value: "ls command run karne se yeh show hota hai ki teen sub-directories hain (Desktop, Documents, aur Images) aur do files hain, script.js aur dundie-awards.txt." },

    { type: "heading", value: "Instructions" },
    { type: "paragraph", value: "Is chapter ke dauran, hum ek house directory explore karenge, jo aap yahan se download kar sakte hain: Download here" },
    { type: "paragraph", value: "Isse apne desktop par save kar lo aur folder ko unzip karo. Phir, cd command ka use karke house directory me change karo." },
    { type: "paragraph", value: "Phir sab directories aur files ko neeche view karo. Aapko yeh dekhna chahiye:" },
    { type: "bullets", value: ["bedroom", "kitchen", "bathroom", "dining-room", "living-room"] }
  ]
},
{
  heading: "04. House Tour",
  blocks: [
    { type: "heading", value: "Traversing the Filesystem" },
    { type: "paragraph", value: "Command line par, cd type karke valid directory name ke sath hum apne current directory ko filesystem me \"aage\" move karte hain, jaise neeche dikhaya gaya hai:" },
    { type: "paragraph", value: "Par yeh sab nahi jo cd command kar sakta hai! Oh no. Iska use hum \"piche\" jane ke liye bhi kar sakte hain filesystem me, using two periods." },
    { type: "code", value: "$ pwd\n/Users/dwight-schrute/schrute-farms\n$ cd ..\n$ pwd\n/Users/dwight-schrute/" },
    { type: "paragraph", value: ".. double-dot syntax ka use hume filesystem me ek level piche ya upar le jaata hai." },
    { type: "paragraph", value: "Ek directory at a time karna thoda tiring ho sakta hai. Is case me, hum forward slash / ka use karke ek command me multiple directories up ya down move kar sakte hain:" },
    { type: "code", value: "$ cd ../..\n$ pwd\n/Users/" },

    { type: "heading", value: "Viewing File Content" },
    { type: "paragraph", value: "Agar hume file ke andar ka content dekhna hai (jaise ek text-based .txt file ya Python .py file), to hum cat command ka use kar sakte hain! 😻" },
    { type: "code", value: "$ pwd\n/Users/dwight-schrute/schrute-farms/\n$ cat beets.txt\nI have 100 beets!" },
    { type: "paragraph", value: "cat command sab text-based content ko file se command line par print karega." },
    { type: "paragraph", value: "Note: echo command ka use bhi file content dekhne ke liye ho sakta hai, par cat command zyada commonly use hota hai." },

    { type: "heading", value: "Instructions" },
    { type: "paragraph", value: "Chaliye directories change karna practice karte hain aur house directory ko \"tour\" karte hain jo humne pehle download kiya tha!" },
    { type: "bullets", value: [
      "House directory se, kitchen directory me change karein.",
      "Phir, ls command ka use karke directory ke content ko view karein.",
      "cat command ka use karke pata lagayein ki peanut butter jar aur jelly kaha hain.",
      "Ab, double period .. syntax ka use karke wapas main house directory me change karein."
    ]},
    { type: "paragraph", value: "Yeh diagram dikhata hai house directory aur uske contents kaise organized hain:" }
  ]
},
{
  heading: "05. Clean Slate",
  blocks: [
    { type: "heading", value: "Clearing the Command Line" },
    { type: "paragraph", value: "Phew! Humne command line par kaafi typing kar li hai! Aur kya aapne notice kiya hai ki agar aap scroll up karte hain to aap sabhi pehle run ki gayi commands dekh sakte hain?" },
    { type: "paragraph", value: "Jabki yeh kuch logon ko bother nahi karta, aap soch rahe honge ki kya koi tarika hai \"clean the slate\" karne ka aur command line ko clear karne ka. Bilkul hai!" },
    { type: "paragraph", value: "clear command sab kuch view se hata deta hai command line par. Lekin, aap apni pehle ki commands ko scroll up karke ab bhi dekh sakte hain." },

    { type: "heading", value: "Keyboard Shortcuts" },
    { type: "paragraph", value: "Jaise aap soch sakte hain, command line zyadatar keyboard se work hoti hai. Jabki aapne kuch awesome commands seekhi aur run ki hain, kuch keyboard shortcuts bhi hain jo similar kaam karte hain." },

    { type: "heading", value: "Command History" },
    { type: "paragraph", value: "Ek bahut helpful shortcut hai aapke keyboard ke ↑ aur ↓ arrow keys ka use karke automatically wo commands lana jo aapne pehle likhi thi." },
    { type: "paragraph", value: "Yeh ek total game-changer aur time-saver hai. Ek command ko type ya retype karne ke bajaye, aap simply is shortcut se usay wapas la sakte hain!" },

    { type: "heading", value: "Tab" },
    { type: "paragraph", value: "Ek aur keyboard shortcut hai jo aapke command line par type karte samay use hota hai!" },
    { type: "paragraph", value: "Command line par type karte samay, tab key ka use existing file ya directory ke names ko auto-complete karne ke liye hota hai:" },
    { type: "bullets", value: [
      "Other command line commands.",
      "Ek existing file ya directory ka name."
    ]},
    { type: "paragraph", value: "Yeh shortcut errors ko reduce karne ke liye kaafi useful ho sakta hai." },

    { type: "heading", value: "Instructions" },
    { type: "paragraph", value: "House directory ke andar rehte hue, chaliye jo humne seekha usay try karte hain!" },
    { type: "bullets", value: [
      "Living-room directory me change karein, phir shelf directory me.",
      "Phir, books.txt file ka content dekhein.",
      "Phir, wapas house directory me change karein.",
      "Ab, clear command ka use karke command line screen ko clear karein!"
    ]}
  ]
},
{
  heading: "06. Scavenger Hunt",
  blocks: [
    { type: "heading", value: "Congrats!" },
    { type: "paragraph", value: "Hooray! Aap chapter ke end tak pahunch gaye hain aur course ka aadha hissa complete kar chuke hain! 🎊" },
    { type: "paragraph", value: "Is chapter me humne yeh seekha:" },
    { type: "bullets", value: [
      "Command line ka brief history.",
      "echo command ka use karke apna input kaise print karein.",
      "Filesystem kya hai aur directories (folders) kaise kaam karte hain.",
      "Filesystem ko ls aur cd commands ke sath kaise dekhein aur traverse karein.",
      "cat command ka use karke file ka content kaise dekhein.",
      "Command line ko kaise clear karein aur keyboard shortcuts ka use karke past commands ko revisit karein."
    ]},
    { type: "paragraph", value: "Humne command line ka use karke apne computer ko navigate kiya aur ek house folder explore kiya." },

    { type: "heading", value: "Instructions" },
    { type: "paragraph", value: "Ab scavenger hunt ka samay hai! Kahin scavenger-hunt directory ke andar ek hidden treasure hai. Kya ho sakta hai?" },
    { type: "paragraph", value: "Pehle, zipped file ko download karein: Download here" },
    { type: "paragraph", value: "Phir, scavenger-hunt directory me change karein." },
    { type: "paragraph", value: "Is directory me multiple clues hain jo hume hidden treasure tak le ja sakti hain. Chaliye command line navigation ka use karke ise dhoondhein!" },
    { type: "paragraph", value: "Refresher ke liye, yeh commands ka breakdown hai jo aapko use karna chahiye:" },
    { type: "table", value: [
      ["echo output-here", "Jo typed hai is command ke sath use print karein"],
      ["pwd", "Current working directory ko print karein"],
      ["cat file-name.extension", "Ek file ka content print karein"],
      ["ls", "Current directory ke contents ko list karein"],
      ["cd directory-name", "Ek existing directory me change karein"],
      ["cd ..", "Ek existing directory me piche change karein"],
      ["cd directory-name/sub-directory-name", "Multiple directories me aage change karein"],
      ["cd ../..", "Multiple directories me piche change karein"],
      ["clear", "Command line ko clear karein"]
    ]},
    { type: "paragraph", value: "Shuru karne ke liye pehla clue dekhein:" },
    { type: "code", value: "$ cat welcome.txt" },
    { type: "paragraph", value: "Happy scavenging!" }
  ]
}
        ],
        english: [
          {
            heading: "01. In The Beginning...",
            blocks: [
              { type: "heading", value: "A Brief History" },
              { type: "paragraph", value: "Welcome to the first chapter of the Command Line course! 🖥️" },
              { type: "paragraph", value: "The command line is a text-based interface for your computer's operating system. Here, you use the keyboard to run commands that perform various tasks on your computer, such as navigation and moving files and folders!" },
              { type: "paragraph", value: "Since the 1970s, the command line interface (CLI) has provided a way to interact with computer systems through commands typed on the keyboard. While graphical user interfaces (GUI) became mainstream in the 80s and 90s, the command line remains popular within the developer community today." },
              { type: "heading", value: "On your computer, the command line icon looks like this:" },
              { type: "image", src: "https://user7921.na.imgto.link/public/20260414/chatgpt-image-apr-14-2026-08-29-53-pm-1.avif", alt: "Command line icons for macOS and Windows" },
              { type: "bullets", value: [
                "Mac: The command line is known as Terminal.",
                "Windows: It is called Command Prompt (or \"CMD\" for short)."
              ]},
              { type: "heading", value: "Even today, working on the command line has some advantages over GUI applications:" },
              { type: "bullets", value: [
                "Automating common tasks can be done with just 1 or 2 commands.",
                "It uses less of the computer's processing power.",
                "Targeting specific resources (like files and folders) is easier."
              ]},
              { type: "paragraph", value: "And you feel like a hacker from the movies! 😎" },
              { type: "paragraph", value: "In this chapter, we will learn to navigate the command line on our machine." },
              { type: "heading", value: "Instructions" },
              { type: "paragraph", value: "Let's do a quick demo of the command line by introducing yourself!" },
              { type: "bullets", value: [
                "Mac users: To access the command line, search for \"Terminal\" using Spotlight (Command + Space).",
                "Windows users: You will need to download Git Bash to use the commands used here. Download here: https://git-scm.com/downloads"
              ]},
              { type: "paragraph", value: "Note: When using Git Bash on Windows, always use the forward slash / character." },
              { type: "paragraph", value: "The first command you will use is the echo command. This is like the \"print statement\" of the command line because it prints whatever you type after echo." },
              { type: "code", value: "$ echo Hi! My name is ..." },
              { type: "paragraph", value: "Note: Do not type the $ prompt symbol. It only indicates which line was typed and which is the output." },
              { type: "paragraph", value: "... replace with your name and press Enter and see the command line will print your name!" },
              { type: "paragraph", value: "Bonus: If you are on a Mac, there is also a special text-to-speech say command. Try running it like this:" },
              { type: "code", value: "$ say Hi! My name is ..." },
              { type: "paragraph", value: "And your computer will literally talk to you through the speakers! 🤯" }
            ]
          },
          {
            heading: "02. Filesystem",
            blocks: [
              { type: "paragraph", value: "Directories Your computer is essentially a filesystem made of folders and files:" },
              { type: "image", src: "https://user7921.na.imgto.link/public/20260414/cli-directory-structure-and-commands-guide.avif", alt: "cli-directory-structure-and-commands-guide" },
              { type: "paragraph", value: "In the context of the command line, we refer to folders as directories." },
              { type: "paragraph", value: "Inside any given directory, there can be:" },
              { type: "bullets", value: [
                "More directories (also known as subdirectories).",
                "Files that contain content (text, image, or video files)."
              ]},
              { type: "heading", value: "Print Working Directory: pwd" },
              { type: "paragraph", value: "Your computer's filesystem can be intimidating at first, and it's possible to get lost easily." },
              { type: "paragraph", value: "The working directory is the location where you are currently positioned in the command line." },
              { type: "paragraph", value: "This is where the pwd command comes in; it's short for \"print working directory\"." },
              { type: "code", value: "$ pwd/Users/dwight-schrute..." },
              { type: "paragraph", value: "This means we are currently in the /Users/dwight-schrute working directory, which is a dwight-schrute folder inside the root Users folder." },
              { type: "heading", value: "Instructions" },
              { type: "paragraph", value: "Let's see what the default working directory is in our filesystem! 📂" },
              { type: "paragraph", value: "After opening the command line, use pwd to print the current working directory." },
              { type: "paragraph", value: "What is the current working directory in the command line?" }
            ]
          },
          {
            heading: "03. Moving Day",
            blocks: [
              { type: "heading", value: "Change Directory: cd" },
              { type: "paragraph", value: "Now we know how to open the command line and see which directory we are in on our computer's filesystem." },
              { type: "paragraph", value: "But how do we actually navigate the filesystem through the command line? We do this with the cd (change directory) command!" },
              { type: "code", value: "$ cd directory-name" },
              { type: "paragraph", value: "directory-name is the directory we want to change into (this becomes the new current directory)." },
              { type: "paragraph", value: "Suppose your username is dwight-schrute and you are currently in that directory:" },
              { type: "code", value: "$ pwd\n/Users/dwight-schrute/" },
              { type: "paragraph", value: "Your username is also a directory that contains more directories, including your computer's desktop! We can move into that Desktop directory using the cd command:" },
              { type: "code", value: "$ cd Desktop\n$ pwd\n/Users/dwight-schrute/Desktop" },
              { type: "heading", value: "List Content: ls" },
              { type: "paragraph", value: "But wait, how can you always know that what you are typing next to cd is a valid directory name? There is a command that lists all sub-directories under our current directory!" },
              { type: "paragraph", value: "We can use the ls list command to show all directories and files that exist directly under our current working directory. Suppose we are in the dwight-schrute directory:" },
              { type: "code", value: "$ ls\nDesktop\nDocuments\nImages\nscript.js\ndundie-awards.txt" },
              { type: "paragraph", value: "Running the ls command shows that there are three sub-directories (Desktop, Documents, and Images) and two files, script.js and dundie-awards.txt." },
              { type: "heading", value: "Instructions" },
              { type: "paragraph", value: "During this chapter, we will explore a house directory, which you can download from here: Download here" },
              { type: "paragraph", value: "Save it to your desktop and unzip the folder. Then, change into the house directory using the cd command." },
              { type: "paragraph", value: "Then view all directories and files below. You should see:" },
              { type: "bullets", value: ["bedroom", "kitchen", "bathroom", "dining-room", "living-room"] }
            ]
          },
          {
            heading: "04. House Tour",
            blocks: [
              { type: "heading", value: "Traversing the Filesystem" },
              { type: "paragraph", value: "On the command line, by typing cd with a valid directory name, we move \"forward\" in the filesystem from our current directory, as shown below:" },
              { type: "paragraph", value: "But that's not all the cd command can do! Oh no. We can also use it to go \"back\" in the filesystem, using two periods." },
              { type: "code", value: "$ pwd\n/Users/dwight-schrute/schrute-farms\n$ cd ..\n$ pwd\n/Users/dwight-schrute/" },
              { type: "paragraph", value: "The .. double-dot syntax takes us one level back or up in the filesystem." },
              { type: "paragraph", value: "Doing one directory at a time can be a bit tiring. In this case, we can move multiple directories up or down in one command using the forward slash /:" },
              { type: "code", value: "$ cd ../..\n$ pwd\n/Users/" },
              { type: "heading", value: "Viewing File Content" },
              { type: "paragraph", value: "If we want to see the content inside a file (like a text-based .txt file or a Python .py file), we can use the cat command! 😻" },
              { type: "code", value: "$ pwd\n/Users/dwight-schrute/schrute-farms/\n$ cat beets.txt\nI have 100 beets!" },
              { type: "paragraph", value: "The cat command will print all text-based content from the file to the command line." },
              { type: "paragraph", value: "Note: The echo command can also be used to see file content, but the cat command is more commonly used." },
              { type: "heading", value: "Instructions" },
              { type: "paragraph", value: "Let's practice changing directories and \"tour\" the house directory we downloaded earlier!" },
              { type: "bullets", value: [
                "From the house directory, change into the kitchen directory.",
                "Then, use the ls command to view the contents of the directory.",
                "Use the cat command to find out where the peanut butter jar and jelly are.",
                "Now, change back to the main house directory using the double period .. syntax."
              ]},
              { type: "paragraph", value: "This diagram shows how the house directory and its contents are organized:" }
            ]
          },
          {
            heading: "05. Clean Slate",
            blocks: [
              { type: "heading", value: "Clearing the Command Line" },
              { type: "paragraph", value: "Phew! We've done a lot of typing on the command line! And have you noticed that if you scroll up, you can see all the previously run commands?" },
              { type: "paragraph", value: "While this doesn't bother some people, you might be wondering if there's a way to \"clean the slate\" and clear the command line. There absolutely is!" },
              { type: "paragraph", value: "The clear command removes everything from view on the command line. However, you can still see your previous commands by scrolling up." },
              { type: "heading", value: "Keyboard Shortcuts" },
              { type: "paragraph", value: "As you might imagine, the command line is mostly operated by keyboard. While you've learned and run some awesome commands, there are also some keyboard shortcuts that do similar things." },
              { type: "heading", value: "Command History" },
              { type: "paragraph", value: "A very helpful shortcut is using the ↑ and ↓ arrow keys on your keyboard to automatically bring up commands you've written before." },
              { type: "paragraph", value: "This is a total game-changer and time-saver. Instead of typing or retyping a command, you can simply bring it back with this shortcut!" },
              { type: "heading", value: "Tab" },
              { type: "paragraph", value: "There is another keyboard shortcut used while typing on your command line!" },
              { type: "paragraph", value: "While typing on the command line, the tab key is used to auto-complete the names of existing files or directories:" },
              { type: "bullets", value: [
                "Other command line commands.",
                "The name of an existing file or directory."
              ]},
              { type: "paragraph", value: "This shortcut can be quite useful for reducing errors." },
              { type: "heading", value: "Instructions" },
              { type: "paragraph", value: "While inside the house directory, let's try what we've learned!" },
              { type: "bullets", value: [
                "Change into the living-room directory, then the shelf directory.",
                "Then, look at the content of the books.txt file.",
                "Then, change back to the house directory.",
                "Now, clear the command line screen using the clear command!"
              ]}
            ]
          },
          {
            heading: "06. Scavenger Hunt",
            blocks: [
              { type: "heading", value: "Congrats!" },
              { type: "paragraph", value: "Hooray! You've reached the end of the chapter and completed half of the course! 🎊" },
              { type: "paragraph", value: "In this chapter, we learned:" },
              { type: "bullets", value: [
                "A brief history of the command line.",
                "How to print your input using the echo command.",
                "What a filesystem is and how directories (folders) work.",
                "How to view and traverse the filesystem with the ls and cd commands.",
                "How to view file content using the cat command.",
                "How to clear the command line and revisit past commands using keyboard shortcuts."
              ]},
              { type: "paragraph", value: "We used the command line to navigate our computer and explored a house folder." },
              { type: "heading", value: "Instructions" },
              { type: "paragraph", value: "Now it's time for a scavenger hunt! Somewhere inside the scavenger-hunt directory is a hidden treasure. What could it be?" },
              { type: "paragraph", value: "First, download the zipped file: Download here" },
              { type: "paragraph", value: "Then, change into the scavenger-hunt directory." },
              { type: "paragraph", value: "There are multiple clues in this directory that can lead us to the hidden treasure. Let's find it using command line navigation!" },
              { type: "paragraph", value: "For a refresher, here is a breakdown of the commands you should use:" },
              { type: "table", value: [
                ["echo output-here", "Print what is typed with this command"],
                ["pwd", "Print the current working directory"],
                ["cat file-name.extension", "Print the content of a file"],
                ["ls", "List the contents of the current directory"],
                ["cd directory-name", "Change into an existing directory"],
                ["cd ..", "Change back into an existing directory"],
                ["cd directory-name/sub-directory-name", "Change forward into multiple directories"],
                ["cd ../..", "Change back through multiple directories"],
                ["clear", "Clear the command line"]
              ]},
              { type: "paragraph", value: "Check the first clue to get started:" },
              { type: "code", value: "$ cat welcome.txt" },
              { type: "paragraph", value: "Happy scavenging!" }
            ]
          }
        ]
      }
    },
    {
      id: "dns-explained",
      title: {
        hinglish: "DNS matlab Internet ki Phonebook: Simple Explanation",
        english: "DNS: The Phonebook of the Internet Explained Simply"
      },
      excerpt: {
        hinglish: "Jab aap browser me google.com type karte ho, toh piche kya hota hai? DNS ke concepts ko Hinglish me samjhein.",
        english: "What happens behind the scenes when you type google.com? Understand DNS concepts in a simple way."
      },
      meta: {
        author: "Habib",
        publishedAt: "Oct 05, 2023",
        readTime: "8 min read",
        category: "Networking",
        tags: ["DNS", "Networking", "Web"],
        likes: 42,
        views: 560
      },
      content: {
        hinglish: [
          {
            heading: "DNS Ka Role",
            text: "DNS matlab Domain Name System. Ye internet ki phonebook ki tarah hai. Jab aap browser me google.com type karte ho, toh DNS use IP address me convert karta hai taaki aapka computer server se connect ho sake."
          }
        ],
        english: [
          {
            heading: "The Role of DNS",
            text: "DNS stands for Domain Name System. It's like the phonebook of the internet. When you type google.com in your browser, DNS converts it into an IP address so your computer can connect to the server."
          }
        ]
      }
    },
    {
      id: "react-ai-ui",
      title: {
        hinglish: "React aur Gemini se Intelligent Interfaces Banana",
        english: "Building Intelligent Interfaces with React and Gemini"
      },
      excerpt: {
        hinglish: "LLMs ko modern UI patterns me integrate karna. AI-driven components banane ki practical guide.",
        english: "Integrating LLMs into modern UI patterns. A practical guide to building AI-driven components."
      },
      meta: {
        author: "Habib",
        publishedAt: "Sep 28, 2023",
        readTime: "12 min read",
        category: "AI",
        tags: ["React", "AI", "Gemini"],
        likes: 67,
        views: 890
      },
      content: {
        hinglish: [
          {
            heading: "AI Integration",
            text: "Modern UI me AI integrate karna sirf API call nahi hai. Hume user experience aur performance ka bhi dhyan rakhna padta hai."
          }
        ],
        english: [
          {
            heading: "AI Integration",
            text: "Integrating AI into modern UI is more than just an API call. We must consider user experience and performance carefully."
          }
        ]
      }
    }
  ]
};
