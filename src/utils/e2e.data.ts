import path from 'path'

export type User = {
  userId: string
  username: string
  password: string
  authFile?: string
  fullName?: string
  email?: string
  affiliation?: string
  affiliationAddress?: string
}

export type UserMap = {
  [key: string]: User
}

function authFile(username: string) {
  return path.join(__dirname, `../../playwright/.auth/${username}.json`)
}

export const users: UserMap = {
  user0: {
    userId: '00000000-0000-0000-0000-000000000000',
    username: 'user0',
    password: 'password',
    authFile: authFile('user0'),
  },
  user1: {
    userId: '11111111-1111-1111-1111-111111111111',
    username: 'user1',
    password: 'password',
    authFile: authFile('user1'),
    fullName: 'User1fn User1ln',
    email: 'user1@example.com',
    affiliation: 'User1 Affiliation',
    affiliationAddress: 'User1 Affiliation Address',
  },
  user2: {
    userId: '22222222-2222-2222-2222-222222222222',
    username: 'user2',
    password: 'password',
    authFile: authFile('user2'),
    fullName: 'User2fn User2ln',
    email: 'user2@example.com',
    affiliation: 'User2 Affiliation',
    affiliationAddress: 'User2 Affiliation Address',
  },
  user3: {
    userId: '33333333-3333-3333-3333-333333333333',
    username: 'user3',
    password: 'password',
    authFile: authFile('user3'),
  },
  user4: {
    userId: '44444444-4444-4444-4444-444444444444',
    username: 'user4',
    password: 'password',
  },
  user5: {
    userId: '55555555-5555-5555-5555-555555555555',
    username: 'user5',
    password: 'password',
  },
  admin: {
    userId: 'c97facc2-92ec-4fa6-80cf-a08ed957255b',
    username: 'admin',
    password: 'password',
  },
  test: {
    userId: '33305763-5e61-4458-94bc-8098e9288a73',
    username: 'test',
    password: 'password',
  },
}
