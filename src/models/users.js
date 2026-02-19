// Mocked static users – no database required
const USERS = {
  'user_001': { id: 'user_001', name: 'Alice Johnson', username: 'alice_j' },
  'user_002': { id: 'user_002', name: 'Bob Smith',    username: 'bob_s'   },
  'user_003': { id: 'user_003', name: 'Carol White',  username: 'carol_w' },
  'user_004': { id: 'user_004', name: 'David Lee',    username: 'david_l' },
  'user_005': { id: 'user_005', name: 'Eva Martinez', username: 'eva_m'   },
};

const USER_IDS = Object.keys(USERS);

function getUser(userId) {
  return USERS[userId] || null;
}

function isValidUser(userId) {
  return Boolean(USERS[userId]);
}

module.exports = { USERS, USER_IDS, getUser, isValidUser };
