import React from "react";
import { Book, Menu, Sunset, Trees, Zap } from "lucide-react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

interface MenuItem {
  title: string;
  url: string;
  description?: string;
  icon?: React.ReactNode;
  items?: MenuItem[];
}

interface Navbar1Props {
  logo?: {
    url: string;
    src: string;
    alt: string;
    title: string;
  };
  menu?: MenuItem[];
  mobileExtraLinks?: {
    name: string;
    url: string;
  }[];
  auth?: {
    login: {
      text: string;
      url: string;
    };
    signup: {
      text: string;
      url: string;
    };
  };
  currentPage: string;
  setCurrentPage: (page: string) => void;
  openJoinModal: (interest?: string) => void;
}

const Navbar1 = ({
  logo = {
    url: "#",
    src: "https://www.shadcnblocks.com/images/block/block-1.svg",
    alt: "logo",
    title: "PAWIN",
  },
  menu = [],
  mobileExtraLinks = [],
  auth = {
    login: { text: "Log in", url: "#" },
    signup: { text: "SignIn/SignUp", url: "#" },
  },
  currentPage,
  setCurrentPage,
  openJoinModal,
}: Navbar1Props) => {
  const [isVisible, setIsVisible] = React.useState(true);
  const [lastScrollY, setLastScrollY] = React.useState(0);

  React.useEffect(() => {
    const controlNavbar = () => {
      if (typeof window !== 'undefined') {
        if (window.scrollY > lastScrollY && window.scrollY > 100) { // scrolling down
          setIsVisible(false);
        } else { // scrolling up
          setIsVisible(true);
        }
        setLastScrollY(window.scrollY);
      }
    };

    window.addEventListener('scroll', controlNavbar);
    return () => {
      window.removeEventListener('scroll', controlNavbar);
    };
  }, [lastScrollY]);

  return (
    <section 
      className={cn(
        "py-2 fixed top-0 w-full z-50 transition-transform duration-300",
        isVisible ? "translate-y-0" : "-translate-y-full",
        window.scrollY > 50 ? "bg-slate-900/40 backdrop-blur-md" : "bg-transparent"
      )}
    >      <div className="container mx-auto px-6">
        <nav className="hidden lg:grid lg:grid-cols-3 items-center h-16 relative">
          <div className="flex items-center h-full">
            <button
              onClick={() => setCurrentPage('home')}
              className="relative h-full flex items-center"
            >
              <img
                src="/img/pawin_logo.png"
                className="h-32 w-auto absolute top-1/2 -translate-y-1/2 left-0 max-w-none z-50"
                alt="PAWIN Logo"
              />
            </button>
          </div>
          <div className="flex justify-center h-full items-center">
            <NavigationMenu>
              <NavigationMenuList>
                {menu.map((item) => renderMenuItem(item, setCurrentPage, currentPage))}
              </NavigationMenuList>
            </NavigationMenu>
          </div>
          <div className="flex justify-end h-full items-center gap-4">
            {/* Logic for Logged In User Avatar */}
            {currentPage === 'home-logged-in' || currentPage === 'dashboard' ? (
              <button 
                onClick={() => setCurrentPage('dashboard')}
                className="h-10 w-10 bg-slate-800 border border-slate-700 rounded-xl flex items-center justify-center text-white font-bold hover:bg-[#ffae1f] hover:border-[#ffae1f] transition-all group shadow-lg shadow-black/20"
                title="Profile"
              >
                <span className="group-hover:scale-110 transition-transform">D</span>
              </button>
            ) : (
              <Button
                size="lg"
                variant="brand"
                className="px-6 font-bold"
                onClick={() => setCurrentPage('signin')}
              >
                SignIn/SignUp
              </Button>
            )}
          </div>
        </nav>
        <div className="block lg:hidden h-14 relative">
          <div className="flex items-center justify-between h-full">
            <button
              onClick={() => setCurrentPage('home')}
              className="relative h-full flex items-center"
            >
              <img
                src="/img/pawin_logo.png"
                className="h-28 w-auto absolute top-1/2 -translate-y-1/2 left-0 max-w-none z-50"
                alt="PAWIN Logo"
              />
            </button>
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" className="border-slate-700 bg-slate-800 text-white">
                  <Menu className="size-4" />
                </Button>
              </SheetTrigger>
              <SheetContent className="overflow-y-auto bg-slate-900 border-slate-800 text-slate-100">
                <SheetHeader>
                  <SheetTitle>
                    <button onClick={() => { setCurrentPage('home'); }} className="flex items-center gap-2">
                      <img src="/img/pawin_logo.png" className="h-20 w-auto" alt="PAWIN Logo" />
                    </button>
                  </SheetTitle>
                </SheetHeader>
                <div className="my-6 flex flex-col gap-6">
                  <Accordion
                    type="single"
                    collapsible
                    className="flex w-full flex-col gap-4"
                  >
                    {menu.map((item) => renderMobileMenuItem(item, setCurrentPage, currentPage))}
                  </Accordion>
                  <div className="border-t border-slate-800 py-4">
                    <div className="grid grid-cols-2 justify-start gap-2">
                      {mobileExtraLinks.map((link, idx) => (
                        <button
                          key={idx}
                          className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-md px-4 py-2 text-sm font-medium text-slate-400 transition-colors hover:bg-slate-800 hover:text-white"
                          onClick={() => { setCurrentPage(link.url); }}
                        >
                          {link.name}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-col gap-3">
                    {currentPage === 'home-logged-in' || currentPage === 'dashboard' ? (
                      <button 
                        onClick={() => setCurrentPage('dashboard')}
                        className="h-12 w-12 bg-slate-800 border border-slate-700 rounded-xl flex items-center justify-center text-white font-bold hover:bg-[#ffae1f] hover:border-[#ffae1f] transition-all group shadow-lg shadow-black/20"
                      >
                        <span className="group-hover:scale-110 transition-transform text-lg">D</span>
                      </button>
                    ) : (
                      <Button variant="brand" size="lg" className="h-12 w-full font-bold" onClick={() => setCurrentPage('signin')}>
                        SignIn/SignUp
                      </Button>
                    )}
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </section>
  );
};

const renderMenuItem = (item: MenuItem, setCurrentPage: (page: string) => void, currentPage: string) => {
  const isActive = item.url === currentPage || (item.items && item.items.some(sub => sub.url === currentPage));

  if (item.items) {
    return (
      <NavigationMenuItem key={item.title}>
        <NavigationMenuTrigger className={`bg-transparent hover:bg-slate-800 data-[state=open]:bg-slate-800 transition-colors ${isActive ? 'text-[#ffae1f] font-bold' : 'text-slate-300 hover:text-[#ffae1f]'}`}>
          {item.title}
        </NavigationMenuTrigger>
        <NavigationMenuContent>
          <ul className="w-80 p-3 bg-slate-800 rounded-lg shadow-2xl transition-all duration-300">
            <NavigationMenuLink>
              {item.items.map((subItem) => (
                <li key={subItem.title}>
                  <button
                    className={`flex w-full select-none gap-4 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-slate-700 hover:text-[#ffae1f] text-left ${currentPage === subItem.url ? 'bg-slate-700 text-[#ffae1f] font-bold' : 'text-slate-300'}`}
                    onClick={() => setCurrentPage(subItem.url)}
                  >
                    {subItem.icon}
                    <div>
                      <div className="text-sm font-semibold">
                        {subItem.title}
                      </div>
                      {subItem.description && (
                        <p className="text-xs leading-snug text-slate-400 mt-1">
                          {subItem.description}
                        </p>
                      )}
                    </div>
                  </button>
                </li>
              ))}
            </NavigationMenuLink>
          </ul>
        </NavigationMenuContent>
      </NavigationMenuItem>
    );
  }

  return (
    <button
      key={item.title}
      className={`group inline-flex h-10 w-max items-center justify-center rounded-md bg-transparent px-4 py-2 text-sm font-medium transition-colors hover:text-[#ffae1f] ${currentPage === item.url ? 'text-[#ffae1f] font-bold' : 'text-slate-400'}`}
      onClick={() => setCurrentPage(item.url)}
    >
      {item.title}
    </button>
  );
};

const renderMobileMenuItem = (item: MenuItem, setCurrentPage: (page: string) => void, currentPage: string) => {
  const isActive = item.url === currentPage || (item.items && item.items.some(sub => sub.url === currentPage));

  if (item.items) {
    return (
      <AccordionItem key={item.title} value={item.title} className="border-b-0">
        <AccordionTrigger className={`py-2 px-0 font-semibold hover:no-underline hover:text-[#ffae1f] ${isActive ? 'text-[#ffae1f]' : 'text-slate-200'}`}>
          {item.title}
        </AccordionTrigger>
        <AccordionContent className="mt-2 ml-4 border-l border-slate-800">
          {item.items.map((subItem) => (
            <button
              key={subItem.title}
              className={`flex w-full select-none gap-4 rounded-md p-3 leading-none outline-none transition-colors hover:text-[#ffae1f] text-left ${currentPage === subItem.url ? 'text-[#ffae1f] font-bold bg-slate-800' : 'text-slate-300'}`}
              onClick={() => setCurrentPage(subItem.url)}
            >
              {subItem.icon}
              <div>
                <div className="text-sm font-semibold">{subItem.title}</div>
                {subItem.description && (
                  <p className="text-xs leading-snug text-slate-400 mt-1">{subItem.description}</p>
                )}
              </div>
            </button>
          ))}
        </AccordionContent>
      </AccordionItem>
    );
  }

  return (
    <button
      key={item.title}
      onClick={() => setCurrentPage(item.url)}
      className={`font-semibold hover:text-[#ffae1f] text-left py-2 ${currentPage === item.url ? 'text-[#ffae1f]' : 'text-slate-200'}`}
    >
      {item.title}
    </button>
  );
};

export { Navbar1 };
