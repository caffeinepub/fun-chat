import Text "mo:core/Text";
import List "mo:core/List";
import Nat "mo:core/Nat";
import Iter "mo:core/Iter";
import Map "mo:core/Map";
import Time "mo:core/Time";
import Array "mo:core/Array";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

actor {
  // Include authorization system
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User Types
  type Role = {
    #user;
    #host;
    #hostAdmin;
    #agency;
    #admin;
  };

  type User = {
    id : Principal;
    username : Text;
    displayName : Text;
    gender : Text;
    bio : Text;
    avatarUrl : Text;
    diamonds : Nat;
    beans : Nat;
  };

  type RechargeRequest = {
    id : Nat;
    user : Principal;
    amount : Nat;
    utrReference : Text;
    status : {
      #pending;
      #approved;
      #rejected;
    };
  };

  type GiftTransaction = {
    sender : Principal;
    receiver : Principal;
    giftType : Text;
    diamondCost : Nat;
    timestamp : Time.Time;
  };

  // Chat Types
  type Room = {
    id : Nat;
    name : Text;
    description : Text;
    isPrivate : Bool;
    roomType : Text;
    owner : Principal;
    watchPartyUrl : ?Text;
  };

  type ChatMessage = {
    id : Nat;
    room : Nat;
    sender : Principal;
    text : Text;
    timestamp : Time.Time;
  };

  type PrivateMessage = {
    id : Nat;
    sender : Principal;
    receiver : Principal;
    text : Text;
    timestamp : Time.Time;
  };

  // Persistent State
  var nextRoomId = 1;
  var nextRechargeId = 1;
  var nextMessageId = 1;

  let users = Map.empty<Principal, User>();
  let roles = Map.empty<Principal, Role>();
  let rooms = Map.empty<Nat, Room>();
  let roomMembers = Map.empty<Nat, List.List<Principal>>();
  let messages = Map.empty<Nat, ChatMessage>();
  let privateMessages = Map.empty<Principal, List.List<PrivateMessage>>();
  let rechargeRequests = Map.empty<Nat, RechargeRequest>();
  let giftTransactions = Map.empty<Nat, GiftTransaction>();

  // User Functions
  public shared ({ caller }) func register(username : Text, displayName : Text, gender : Text, bio : Text, avatarUrl : Text) : async () {
    if (users.containsKey(caller)) { Runtime.trap("This user already exists") };

    let user : User = {
      id = caller;
      username;
      displayName;
      gender;
      bio;
      avatarUrl;
      diamonds = 0;
      beans = 0;
    };

    users.add(caller, user);
    roles.add(caller, #user);
  };

  public query ({ caller }) func getUser(id : Principal) : async ?User {
    // Any authenticated user can view other users' profiles
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    users.get(id);
  };

  public query ({ caller }) func getCallerUser() : async ?User {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view their profile");
    };
    users.get(caller);
  };

  // Required by frontend: getCallerUserProfile
  public query ({ caller }) func getCallerUserProfile() : async ?User {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view their profile");
    };
    users.get(caller);
  };

  // Required by frontend: getUserProfile
  public query ({ caller }) func getUserProfile(user : Principal) : async ?User {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    users.get(user);
  };

  // Required by frontend: saveCallerUserProfile
  public shared ({ caller }) func saveCallerUserProfile(displayName : Text, gender : Text, bio : Text, avatarUrl : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    
    switch (users.get(caller)) {
      case (null) { Runtime.trap("User not found") };
      case (?user) {
        let updatedUser = {
          user with
          displayName;
          gender;
          bio;
          avatarUrl;
        };
        users.add(caller, updatedUser);
      };
    };
  };

  public query ({ caller }) func getRole(user : Principal) : async ?Role {
    // Only admins or the user themselves can view roles
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own role");
    };
    roles.get(user);
  };

  public shared ({ caller }) func updateProfile(displayName : Text, gender : Text, bio : Text, avatarUrl : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update profiles");
    };
    
    switch (users.get(caller)) {
      case (null) { Runtime.trap("User not found") };
      case (?user) {
        let updatedUser = {
          user with
          displayName;
          gender;
          bio;
          avatarUrl;
        };
        users.add(caller, updatedUser);
      };
    };
  };

  // Admin Functions
  public shared ({ caller }) func assignRole(user : Principal, role : Role) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can assign roles");
    };
    roles.add(user, role);
  };

  public query ({ caller }) func listUsers() : async [User] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can list users");
    };
    users.values().toArray();
  };

  // Diamonds and Beans

  public query ({ caller }) func getDiamondBalance() : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view balance");
    };
    
    switch (users.get(caller)) {
      case (null) { Runtime.trap("User not found") };
      case (?user) { user.diamonds };
    };
  };

  public query ({ caller }) func getBeanBalance() : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view balance");
    };
    
    switch (users.get(caller)) {
      case (null) { Runtime.trap("User not found") };
      case (?user) { user.beans };
    };
  };

  public shared ({ caller }) func requestRecharge(amount : Nat, utrReference : Text) : async RechargeRequest {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can request recharge");
    };
    
    let request : RechargeRequest = {
      id = nextRechargeId;
      user = caller;
      amount;
      utrReference;
      status = #pending;
    };

    rechargeRequests.add(nextRechargeId, request);
    nextRechargeId += 1;
    request;
  };

  // Admin approve recharge
  public shared ({ caller }) func approveRecharge(requestId : Nat) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can approve recharges");
    };

    switch (rechargeRequests.get(requestId)) {
      case (null) { Runtime.trap("Recharge request not found") };
      case (?request) {
        rechargeRequests.add(requestId, { request with status = #approved });

        switch (users.get(request.user)) {
          case (null) { Runtime.trap("User not found") };
          case (?user) {
            let updatedUser = { user with diamonds = user.diamonds + request.amount };
            users.add(request.user, updatedUser);
          };
        };
      };
    };
  };

  // Admin reject recharge
  public shared ({ caller }) func rejectRecharge(requestId : Nat) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can reject recharges");
    };

    switch (rechargeRequests.get(requestId)) {
      case (null) { Runtime.trap("Recharge request not found") };
      case (?request) {
        rechargeRequests.add(requestId, { request with status = #rejected });
      };
    };
  };

  public query ({ caller }) func listRechargeRequests() : async [RechargeRequest] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can list recharge requests");
    };
    rechargeRequests.values().toArray();
  };

  public shared ({ caller }) func sendGift(receiver : Principal, giftType : Text, diamondCost : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can send gifts");
    };
    
    switch (users.get(caller)) {
      case (null) { Runtime.trap("Sender not found") };
      case (?sender) {
        if (sender.diamonds < diamondCost) {
          Runtime.trap("Insufficient balance");
        };

        switch (users.get(receiver)) {
          case (null) { Runtime.trap("Receiver not found") };
          case (?receiverUser) {
            let updatedSender = { sender with diamonds = sender.diamonds - diamondCost };
            let updatedReceiver = {
              receiverUser with
              beans = receiverUser.beans + (diamondCost / 4 : Nat);
            };

            users.add(caller, updatedSender);
            users.add(receiver, updatedReceiver);

            let giftId = giftTransactions.size();
            let gift : GiftTransaction = {
              sender = caller;
              receiver;
              giftType;
              diamondCost;
              timestamp = Time.now();
            };

            giftTransactions.add(giftId, gift);
          };
        };
      };
    };
  };

  public query ({ caller }) func listGiftTransactions() : async [GiftTransaction] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view gift transactions");
    };
    giftTransactions.values().toArray();
  };

  // Chat Rooms

  public shared ({ caller }) func createRoom(name : Text, description : Text, isPrivate : Bool, roomType : Text) : async Room {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create rooms");
    };
    
    let room : Room = {
      id = nextRoomId;
      name;
      description;
      isPrivate;
      roomType;
      owner = caller;
      watchPartyUrl = null;
    };

    rooms.add(nextRoomId, room);
    roomMembers.add(nextRoomId, List.singleton<Principal>(caller));
    nextRoomId += 1;
    room;
  };

  public shared ({ caller }) func joinRoom(roomId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can join rooms");
    };
    
    switch (rooms.get(roomId)) {
      case (null) { Runtime.trap("Room not found") };
      case (?_) {
        let currentMembers = switch (roomMembers.get(roomId)) {
          case (null) { List.empty<Principal>() };
          case (?members) { members };
        };
        if (currentMembers.any(func(m) { m == caller })) { return () };
        currentMembers.add(caller);
        roomMembers.add(roomId, currentMembers);
      };
    };
  };

  public shared ({ caller }) func leaveRoom(roomId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can leave rooms");
    };
    
    switch (roomMembers.get(roomId)) {
      case (null) { Runtime.trap("Room not found") };
      case (?members) {
        let filteredMembers = members.filter(func(m) { m != caller });
        roomMembers.add(roomId, filteredMembers);
      };
    };
  };

  public query ({ caller }) func listRooms() : async [Room] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can list rooms");
    };
    rooms.values().toArray();
  };

  public query ({ caller }) func getRoomMembers(roomId : Nat) : async [Principal] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view room members");
    };
    
    switch (roomMembers.get(roomId)) {
      case (null) { Runtime.trap("Room not found") };
      case (?members) { members.toArray() };
    };
  };

  public shared ({ caller }) func sendMessage(roomId : Nat, text : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can send messages");
    };
    
    switch (rooms.get(roomId)) {
      case (null) { Runtime.trap("Room not found") };
      case (?_) {
        // Verify user is a member of the room
        let members = switch (roomMembers.get(roomId)) {
          case (null) { Runtime.trap("Room has no members") };
          case (?m) { m };
        };
        
        if (not members.any(func(m) { m == caller })) {
          Runtime.trap("Unauthorized: Must be a room member to send messages");
        };
        
        let message : ChatMessage = {
          id = nextMessageId;
          room = roomId;
          sender = caller;
          text;
          timestamp = Time.now();
        };

        messages.add(nextMessageId, message);
        nextMessageId += 1;
      };
    };
  };

  public query ({ caller }) func getRoomMessages(roomId : Nat) : async [ChatMessage] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view messages");
    };
    
    // Verify user is a member of the room
    let members = switch (roomMembers.get(roomId)) {
      case (null) { Runtime.trap("Room not found") };
      case (?m) { m };
    };
    
    if (not members.any(func(m) { m == caller })) {
      Runtime.trap("Unauthorized: Must be a room member to view messages");
    };
    
    messages.values().filter(func(m) { m.room == roomId }).toArray();
  };

  public shared ({ caller }) func setWatchPartyUrl(roomId : Nat, url : Text) : async () {
    switch (rooms.get(roomId)) {
      case (null) { Runtime.trap("Room not found") };
      case (?room) {
        // Check if caller is room owner, host, hostAdmin, or admin
        let isOwner = room.owner == caller;
        let isAuthorized = switch (roles.get(caller)) {
          case (?role) {
            switch (role) {
              case (#admin) { true };
              case (#host) { true };
              case (#hostAdmin) { true };
              case (_) { false };
            };
          };
          case (null) { false };
        };
        
        if (not (isOwner or isAuthorized)) {
          Runtime.trap("Unauthorized: Only room owner, host, hostAdmin, or admin can set watch party URL");
        };
        
        let updatedRoom = { room with watchPartyUrl = ?url };
        rooms.add(roomId, updatedRoom);
      };
    };
  };

  // Private Messaging

  public shared ({ caller }) func sendPrivateMessage(receiver : Principal, text : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can send private messages");
    };
    
    let message = {
      id = nextMessageId;
      sender = caller;
      receiver;
      text;
      timestamp = Time.now();
    };

    let currentMessages = switch (privateMessages.get(caller)) {
      case (null) { List.empty<PrivateMessage>() };
      case (?msgs) { msgs };
    };

    currentMessages.add(message);
    privateMessages.add(caller, currentMessages);
    nextMessageId += 1;
  };

  public query ({ caller }) func getPrivateMessages(user : Principal) : async [PrivateMessage] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view private messages");
    };
    
    // Users can only view their own private messages
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own private messages");
    };
    
    switch (privateMessages.get(user)) {
      case (null) { [] };
      case (?msgs) { msgs.toArray() };
    };
  };

  // Admin stats
  public query ({ caller }) func getPlatformStats() : async { totalUsers : Nat; totalRechargesApproved : Nat } {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can view platform stats");
    };
    
    let totalUsers = users.size();
    let totalRechargesApproved = rechargeRequests.values().filter(func(r) {
      switch (r.status) {
        case (#approved) { true };
        case (_) { false };
      };
    }).toArray().size();
    
    { totalUsers; totalRechargesApproved };
  };
};
