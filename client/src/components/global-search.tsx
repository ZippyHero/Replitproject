import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Search, ExternalLink } from "lucide-react";
import { useLocation } from "wouter";

interface SearchResult {
  title: string;
  url: string;
  content: string;
  pageType: string;
}

export default function GlobalSearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [, setLocation] = useLocation();

  // Page content database for searching
  const pageContent = [
    {
      title: "ArtConnect - Where Art Meets Purpose",
      url: "/",
      content: "Connect with Professional Artists creative freelance platform human-verified artists educational content social impact projects portfolio showcase career development Find Opportunities Learn Portfolio Forum About verified artists graphic designers illustrators musicians photographers 3D artists traditional painters videographers UI/UX designers web designers brand designers",
      pageType: "Landing"
    },
    {
      title: "Opportunities - Find Creative Work",
      url: "/opportunities",
      content: "Opportunities jobs commissions creative opportunities freelance projects remote work graphic design illustration web development UI UX design photography videography music composition animation 3D modeling traditional art painting murals logo design branding social impact nonprofit education community art career development salary ranges $45000 $75000 $98000 $120000 apply for jobs post jobs hire artists",
      pageType: "Jobs & Commissions"
    },
    {
      title: "Learn - Career Development Resources",
      url: "/learn",
      content: "Learn education career development resources tutorials guides industry insights portfolio tips skill building professional development creative business freelancing pricing client communication marketing contracts negotiations creative careers art education design courses photography tutorials music production video editing animation courses",
      pageType: "Education"
    },
    {
      title: "Portfolio - Artist Showcase",
      url: "/portfolio",
      content: "Portfolio artist showcase browse artists search filter digital art traditional art illustration graphic design UI UX design 3D modeling animation photography music video editing web design brand design artist profiles verified human artists creative professionals find talent hire artists view portfolios artwork gallery",
      pageType: "Directory"
    },
    {
      title: "Forum - Community Discussions",
      url: "/forum",
      content: "Forum community discussions artist tips promotion career growth social media marketing pricing strategies client communication networking creative business freelancing income streams passive income teaching workshops online courses mentorship skill development industry trends creative techniques art materials digital tools software photography equipment post discussions community support",
      pageType: "Community"
    },
    {
      title: "About Us - Our Mission & Values",
      url: "/about",
      content: "About Us ArtConnect mission human-verified artists educational focus social impact nonprofit projects community learning mentorship skill sharing quality collaboration authentic creativity verified community purpose-driven meaningful creative work platform values team contact",
      pageType: "Information"
    },
    {
      title: "Dashboard - Your Creative Hub",
      url: "/home",
      content: "Dashboard welcome creative hub profile portfolio projects messages notifications career development skill tracking progress analytics featured artists recommendations personalized feed activity timeline project history my account settings",
      pageType: "Personal"
    },
    {
      title: "Messages - Communication Center",
      url: "/messages",
      content: "Messages communication center chat conversations project discussions collaboration artist client communication real-time messaging file sharing project updates feedback reviews testimonials inbox direct messages",
      pageType: "Communication"
    },
    {
      title: "Data Sources - Career Information",
      url: "/sources",
      content: "Data Sources Bureau of Labor Statistics BLS career information salary data employment statistics graphic designer median salary web developer UI UX designer photographer videographer musician artist employment outlook career prospects education requirements research citations",
      pageType: "Research"
    }
  ];

  useEffect(() => {
    if (query.length < 2) {
      setResults([]);
      return;
    }

    setIsSearching(true);
    
    // Simulate search with slight delay for better UX
    const timer = setTimeout(() => {
      const searchResults = pageContent.filter(page => {
        const searchText = (page.title + " " + page.content).toLowerCase();
        const searchQuery = query.toLowerCase();
        
        // Search for exact matches and partial matches
        return searchText.includes(searchQuery) || 
               searchQuery.split(' ').some(term => searchText.includes(term));
      }).map(page => {
        // Highlight matching content
        const searchQuery = query.toLowerCase();
        const content = page.content;
        const index = content.toLowerCase().indexOf(searchQuery);
        
        let snippet = content;
        if (index !== -1) {
          const start = Math.max(0, index - 50);
          const end = Math.min(content.length, index + searchQuery.length + 50);
          snippet = (start > 0 ? "..." : "") + 
                   content.slice(start, end) + 
                   (end < content.length ? "..." : "");
        } else {
          // If no exact match, show first 100 characters
          snippet = content.slice(0, 100) + (content.length > 100 ? "..." : "");
        }

        return {
          ...page,
          content: snippet
        };
      });

      setResults(searchResults);
      setIsSearching(false);
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  const handleResultClick = (url: string) => {
    setLocation(url);
    setQuery("");
    setResults([]);
  };

  return (
    <div className="relative w-full max-w-md" data-testid="global-search">
      <div className="relative">
        <Input
          type="text"
          placeholder="Search all pages..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="pl-10 pr-4"
          data-testid="search-input"
        />
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
      </div>

      {/* Search Results Dropdown */}
      {(query.length >= 2 && (results.length > 0 || isSearching)) && (
        <Card className="absolute top-full left-0 right-0 mt-1 z-50 max-h-96 overflow-y-auto" data-testid="search-results">
          <CardContent className="p-0">
            {isSearching ? (
              <div className="p-4 text-center text-gray-500" data-testid="search-loading">
                Searching...
              </div>
            ) : results.length > 0 ? (
              <div className="divide-y">
                {results.map((result, index) => (
                  <div
                    key={index}
                    className="p-3 hover:bg-gray-50 cursor-pointer transition-colors"
                    onClick={() => handleResultClick(result.url)}
                    data-testid={`search-result-${index}`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="font-medium text-sm text-gray-900">{result.title}</h4>
                        <p className="text-xs text-gray-600 mt-1">{result.content}</p>
                        <span className="inline-block mt-1 px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded">
                          {result.pageType}
                        </span>
                      </div>
                      <ExternalLink className="h-4 w-4 text-gray-400 ml-2 flex-shrink-0" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-4 text-center text-gray-500" data-testid="no-results">
                No results found for "{query}"
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}