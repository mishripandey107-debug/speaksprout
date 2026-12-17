if (window.firebase && firebaseConfig.apiKey) {
  firebase.initializeApp(firebaseConfig);
  const plainWelcome = welcome;
  welcome = function () {
    plainWelcome();
    add("button", "Continue with Google").onclick = async () => {
      try {
        const result = await firebase.auth().signInWithPopup(new firebase.auth.GoogleAuthProvider());
        localStorage.setItem("user", "g_" + result.user.uid);
        enter();
      } catch (error) {
        add("p", "Google sign-in failed: " + error.code, "error");
      }
    };
  };
  logout.addEventListener("click", () => firebase.auth().signOut());
  welcome();
}