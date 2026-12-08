export interface SubnavigationItem {
  id: number
  heading: string
  links: { id: number; label: string; link: string; logout?: boolean }[]
}

interface MenuItem {
  id: number
  title: string
  url: string
  subNavigationGroups: SubnavigationItem[] | []
}

const storeSubNavigationGroups = [
  {
    id: 122,
    heading: 'Store',
    links: [
      {
        id: 119,
        label: 'Reward Vault',
        link: '/store/vault',
      },
      {
        id: 119,
        label: 'Bonuses',
        link: '/account/bonuses',
      },
    ],
  },
  {
    id: 6,
    heading: 'Platforms',
    links: [
      {
        id: 19,
        label: 'Steam',
        link: '/store/search?q=Steam%20Gift%20Card&size=n_20_n',
      },
      {
        id: 20,
        label: 'Amazon',
        link: '/store/search?q=Amazon&size=n_20_n',
      },
      {
        id: 21,
        label: 'Xbox',
        link: '/store/search?size=n_20_n&filters%5B0%5D%5Bfield%5D=tags&filters%5B0%5D%5Bvalues%5D%5B0%5D=Xbox&filters%5B0%5D%5Btype%5D=all',
      },
      {
        id: 22,
        label: 'Google Play',
        link: '/store/search?q=Google Play&size=n_20_n',
      },
      {
        id: 23,
        label: 'Minecraft',
        link: '/store/search?q=Minecraft&size=n_20_n&filters%5B0%5D%5Bfield%5D=tags&filters%5B0%5D%5Bvalues%5D%5B0%5D=Minecraft&filters%5B0%5D%5Btype%5D=all',
      },
    ],
  },
  {
    id: 7,
    heading: 'Cash',
    links: [
      {
        id: 24,
        label: 'PayPal',
        link: '/store/search?q=PayPal&size=n_20_n',
      },
      {
        id: 25,
        label: 'Venmo',
        link: '/store/search?q=Venmo&size=n_20_n',
      },
      {
        id: 26,
        label: 'VISA',
        link: '/store/search?q=visa&size=n_20_n',
      },
      {
        id: 27,
        label: 'Mastercard',
        link: '/store/search?q=mastercard&size=n_20_n',
      },
    ],
  },
  {
    id: 8,
    heading: 'Other Items',
    links: [
      {
        id: 30,
        label: 'Donations',
        link: '/store/search?q=Donation&size=n_20_n',
      },
      {
        id: 31,
        label: 'Gaming Gift Cards',
        link: '/store/search?q=Gaming%20Gift%20&size=n_20_n',
      },
      {
        id: 32,
        label: 'Other Gift Cards',
        link: '/store/search?q=Other%20Gift&size=n_20_n',
      },
    ],
  },
]

export const accountMenuItem: MenuItem = {
  id: 5,
  title: 'Account',
  url: '/account/summary',
  subNavigationGroups: [
    {
      id: 6,
      heading: 'Account',
      links: [
        {
          id: 19,
          label: 'Profile',
          link: '/account/summary',
        },
        {
          id: 20,
          label: 'Referrals',
          link: '/account/referrals',
        },
        {
          id: 26,
          label: 'Bonuses',
          link: '/account/bonuses',
        },
        {
          id: 32,
          label: 'Demand Alerts',
          link: '/account/alerts',
        },
      ],
    },
    {
      id: 7,
      heading: '',
      links: [
        {
          id: 21,
          label: 'Logout',
          link: '/',
          logout: true,
        },
      ],
    },
  ],
}

export const getNavigationMenuItems = (isUserAuthenticated: boolean, isDesktop: boolean): MenuItem[] => {
  const menuItems: MenuItem[] = [
    {
      id: 1,
      title: 'Earn',
      url: isUserAuthenticated ? '/earn/summary' : '/earn',
      subNavigationGroups: [
        {
          id: 1,
          heading: 'Earn',
          links: [
            {
              id: 39,
              label: 'Earning Summary',
              link: isUserAuthenticated ? '/earn/summary' : '/earn',
            },
            {
              id: 40,
              label: 'Salad Network Monitor',
              link: '/earn/demand',
            },
          ],
        },
      ],
    },
    {
      id: 2,
      title: 'Store',
      url: '/store',
      subNavigationGroups: isUserAuthenticated ? storeSubNavigationGroups : [],
    },
    {
      id: 3,
      title: 'Help',
      url: '#',
      subNavigationGroups: [
        {
          id: 3,
          heading: 'Help',
          links: [
            {
              id: 16,
              label: 'Help Portal',
              link: 'https://support.salad.com',
            },
            {
              id: 7,
              label: 'Discord',
              link: 'https://discord.gg/salad',
            },
            {
              id: 6,
              label: 'Reddit',
              link: 'https://www.reddit.com/r/SaladChefs/',
            },
          ],
        },
      ],
    },
    {
      id: 4,
      title: 'Blog',
      url: 'https://salad.com/community/blog',
      subNavigationGroups: [],
    },
  ]

  return !isDesktop && isUserAuthenticated ? [...menuItems, accountMenuItem] : menuItems
}
