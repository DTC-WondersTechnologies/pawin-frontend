import React from 'react';
import { Users, Briefcase, Heart, Book, Info, Mail } from "lucide-react";
import { Navbar1 } from "./shadcnblocks-com-navbar1";

interface Navbar1DemoProps {
  setCurrentPage: (page: string) => void;
  openJoinModal: (interest?: string) => void;
  currentPage: string;
}

const Navbar1Demo: React.FC<Navbar1DemoProps> = ({ setCurrentPage, openJoinModal, currentPage }) => {
  const demoData = {
    logo: {
      url: "#",
      src: "/img/pawin_logo.png",
      alt: "PAWIN",
      title: "PAWIN",
    },
    menu: [
      {
        title: "Home",
        url: "home",
      },
      {
        title: "Services",
        url: "#",
        items: [
          {
            title: "Innovators",
            description: "Empowering young thinkers to build the future.",
            icon: <Book className="size-5 shrink-0 text-[#ffae1f]" />,
            url: "innovators",
          },
          {
            title: "Investors",
            description: "Connecting capital to high-impact projects.",
            icon: <Briefcase className="size-5 shrink-0 text-[#fe4f51]" />,
            url: "investors",
          },
          {
            title: "Community",
            description: "Join a network of support and collaboration.",
            icon: <Heart className="size-5 shrink-0 text-[#ffae1f]" />,
            url: "community",
          },
        ],
      },
      {
        title: "About",
        url: "about",
      },
      {
        title: "Contact",
        url: "contact",
      },
    ],
    mobileExtraLinks: [
      { name: "Careers", url: "careers" },
      { name: "Support", url: "contact" },
    ],
    auth: {
      login: { text: "Log in", url: "#" },
      signup: { text: "Join Now", url: "#" },
    },
  };

  return (
    <Navbar1 
        {...demoData} 
        currentPage={currentPage}
        setCurrentPage={setCurrentPage} 
        openJoinModal={openJoinModal} 
    />
  );
}

export { Navbar1Demo };
