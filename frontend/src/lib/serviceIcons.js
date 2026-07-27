import { Server, Network, Briefcase } from 'lucide-react';

export const serviceIconMap = {
  server: Server,
  network: Network,
  briefcase: Briefcase
};

export const getServiceIcon = (icon) => serviceIconMap[icon];
