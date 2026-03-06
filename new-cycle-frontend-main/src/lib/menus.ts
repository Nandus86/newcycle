import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  Package,
  FolderTree,
  Mail,
  FileText,
  MessageSquare,
  Image,
  Images,
  GalleryVerticalEnd,
  ScrollText,
  Facebook,
  Instagram,
  Linkedin,
  Phone,
  Handshake,
} from "lucide-react";
import { envClient } from "./env.client";

export const menuItems = [
  { href: "/", label: "Home" },
  { href: "/produtos", label: "Catálogo" },
  { href: "/categorias", label: "Categorias" },
  { href: "/blog", label: "Blog" },
  { href: "/fale-conosco", label: "Fale Conosco" },
  { href: "/empresa", label: "Empresa" },
];

export const adminNavItems = [
  {
    href: "/admin",
    label: "Dashboard",
    icon: LayoutDashboard,
    description: "Visão geral e estatísticas",
  },
  {
    href: "/admin/products",
    label: "Produtos",
    icon: Package,
    description: "Cadastre e gerencie produtos",
  },
  {
    href: "/admin/categories",
    label: "Categorias",
    icon: FolderTree,
    description: "Organize produtos por categorias",
  },
  {
    href: "/admin/contacts",
    label: "Contatos",
    icon: Mail,
    description: "Gerencie contatos e leads",
  },
  {
    href: "/admin/quotes",
    label: "Cotações",
    icon: FileText,
    description: "Acompanhe solicitações de cotação",
  },
  {
    href: "/admin/medias",
    label: "Mídias",
    icon: Image,
    description: "Upload e organização de imagens",
  },
  {
    href: "/admin/banners",
    label: "Banners",
    icon: Images,
    description: "Gerencie banners do site",
  },
  {
    href: "/admin/gallery",
    label: "Galeria",
    icon: GalleryVerticalEnd,
    description: "Gerencie as imagens exibidas na galeria",
  },
  {
    href: "/admin/partner-logos",
    label: "Logos de Parceiros",
    icon: Handshake,
    description: "Gerencie as logos exibidas nas parcerias",
  },
  {
    href: "/admin/blog",
    label: "Blog",
    icon: MessageSquare,
    description: "Publique e gerencie artigos",
  },
  {
    href: "/admin/logs",
    label: "Auditoria",
    icon: ScrollText,
    description: "Visualize ações registradas",
  },
];

type SocialIcon = {
  href: string;
  label: string;
  icon: LucideIcon;
};

export const socialIcons: SocialIcon[] = [
  {
    href: "https://www.facebook.com/newcyclereabilitacao",
    label: "Facebook",
    icon: Facebook,
  },
  {
    href: "https://www.instagram.com/newcyclereab/",
    label: "Instagram",
    icon: Instagram,
  },
  {
    href: "https://br.linkedin.com/company/new-cycle",
    label: "LinkedIn",
    icon: Linkedin,
  },
  {
    href: `https://wa.me/${envClient.NEXT_PUBLIC_WHATSAPP}?text=%22Oi,%20tudo%20bem?%20Vim%20pelo%20site%20da%20New%20Cycle.%20Preciso%20de%20ajuda,%20consegue%20me%20ajudar?%22`,
    label: "WhatsApp",
    icon: Phone,
  },
];
