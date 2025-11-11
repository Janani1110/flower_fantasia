<script lang="ts">
  import { doc, getDoc } from "firebase/firestore";
  import { onMount } from "svelte";
  import { firestore, user } from "$lib/firebase";
  import { derived } from "svelte/store";

  let data: any;
  let isLoading = true;

  // Create a derived store that checks if the user is available
  const userStore = derived(user, ($user) => {
    if ($user) {
      return $user;
    }
    return null;
  });

  onMount(async () => {
    // Subscribe to the user store to wait for the user to be defined
    const unsubscribe = userStore.subscribe(async ($user) => {
      if ($user) {
        const db = firestore;
        const docRef = doc(db, "cart", $user.uid);

        const docSnap = await getDoc(docRef);
        data = docSnap.data()?.data[0];
        isLoading = false; // Set loading to false after data is fetched
        unsubscribe(); // Unsubscribe to prevent further calls
      }
    });
  });
</script>

{#if isLoading}
  <p>Loading...</p>
{:else}
  <span>{data ? data.name : "No data found"}</span>
{/if}
