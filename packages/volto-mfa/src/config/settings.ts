import type { ConfigType } from '@plone/registry';
import Login from '../components/Login/Login';
import TwoFactorAuthentication from '../components/TwoFactorAuthentication/TwoFactorAuthentication';

export default function install(config: ConfigType) {
  // Add-on routes come before Volto's own routes, so these replace the
  // default login form.
  config.addonRoutes = [
    ...(config.addonRoutes || []),
    { path: '/login', component: Login },
    { path: '/**/login', component: Login },
    { path: '/two-factor-authentication', component: TwoFactorAuthentication },
  ];

  config.settings.nonContentRoutes = [
    ...config.settings.nonContentRoutes,
    '/two-factor-authentication',
  ];

  return config;
}
