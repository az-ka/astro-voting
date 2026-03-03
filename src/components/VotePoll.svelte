<script lang="ts">
  import { setupConvex, useQuery } from "convex-svelte";
  import { convex } from "../lib/convex"; // Tetap digunakan untuk mutasi
  import { api } from "../../convex/_generated/api";
  import type { Id } from "../../convex/_generated/dataModel";
  import { toast } from "svelte-sonner";
  import { onMount } from "svelte";

  // Svelte 5 Props
  let { pollId }: { pollId: string } = $props();

  // Inisialisasi convex-svelte dengan URL (sesuai standar repo convex-backend)
  setupConvex(import.meta.env.PUBLIC_CONVEX_URL);

  // Berlangganan data secara reaktif menggunakan closure () => ...
  // Ini memastikan pollId selalu up-to-date jika berubah
  const poll = useQuery(api.polls.getPoll, () => ({ pollId: pollId as Id<"polls"> }));

  let loading = $state(false);
  let hasVoted = $state(false);
  let userId = $state("");

  onMount(() => {
    let id = localStorage.getItem("pulse_user_id");
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem("pulse_user_id", id);
    }
    userId = id;
    
    if (localStorage.getItem(`voted_${pollId}`)) {
      hasVoted = true;
    }
  });

  async function handleVote(index: number) {
    if (hasVoted || loading) return;

    loading = true;
    const toastId = toast.loading("Mengirim suara Anda...");

    try {
      await convex.mutation(api.polls.castVote, {
        pollId: pollId as Id<"polls">,
        optionIndex: index,
        identifier: userId
      });

      hasVoted = true;
      localStorage.setItem(`voted_${pollId}`, "true");
      toast.success("Suara berhasil direkam! 🗳️", { id: toastId });
    } catch (err: any) {
      toast.error(err.message || "Gagal mengirim suara.", { id: toastId });
    } finally {
      loading = false;
    }
  }

  function getPercentage(votes: number, total: number) {
    if (total === 0) return 0;
    return (votes / total) * 100;
  }
</script>

<div class="w-full max-w-2xl mx-auto px-4 py-8">
  {#if poll.isLoading}
    <div class="flex flex-col items-center justify-center min-h-[400px] gap-6">
      <div class="relative size-16">
        <div class="absolute inset-0 border-4 border-blue-600/20 rounded-full"></div>
        <div class="absolute inset-0 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
      <p class="text-zinc-500 font-bold tracking-widest uppercase text-xs animate-pulse">Menghubungkan ke Real-time Engine...</p>
    </div>
  {:else if poll.error}
    <div class="p-8 bg-red-50 dark:bg-red-950/10 border-2 border-red-200 dark:border-red-900/20 rounded-3xl text-center space-y-4">
      <div class="size-12 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto text-red-600">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
      </div>
      <p class="text-red-700 dark:text-red-400 font-black text-xl">Waduh, koneksi terputus!</p>
    </div>
  {:else if !poll.data}
    <div class="p-16 bg-zinc-100 dark:bg-zinc-900 rounded-[2.5rem] text-center border-4 border-dashed border-zinc-200 dark:border-zinc-800 space-y-4">
      <p class="text-zinc-400 font-black text-2xl uppercase tracking-tighter italic">Survey tidak ditemukan.</p>
    </div>
  {:else}
    <div class="bg-white dark:bg-zinc-900 p-10 rounded-[2.5rem] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.1)] dark:shadow-[0_32px_64px_-16px_rgba(0,0,0,0.5)] border border-zinc-100 dark:border-zinc-800 relative overflow-hidden group">
      <!-- Decorative Background Glow -->
      <div class="absolute -top-24 -right-24 size-64 bg-blue-500/5 blur-[100px] pointer-events-none group-hover:bg-blue-500/10 transition-colors duration-1000"></div>
      
      <header class="mb-12 relative">
        <div class="flex items-center gap-3 mb-6">
          <span class="px-3 py-1 bg-blue-600 text-white text-[10px] font-black uppercase tracking-[0.2em] rounded-md shadow-lg shadow-blue-500/30">
            Live
          </span>
          <div class="h-px flex-1 bg-zinc-100 dark:bg-zinc-800"></div>
          <span class="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
            {poll.data.totalVotes} Suara
          </span>
        </div>
        
        <h2 class="text-4xl sm:text-5xl font-black text-zinc-900 dark:text-white tracking-tight leading-[1.1]">
          {poll.data.question}
        </h2>
      </header>

      <div class="grid gap-4">
        {#each poll.data.options as option, i}
          {@const count = poll.data.results[i]}
          {@const percent = getPercentage(count, poll.data.totalVotes)}
          
          <button
            onclick={() => handleVote(i)}
            disabled={hasVoted || loading}
            class="w-full relative group text-left transition-all overflow-hidden rounded-2xl border-2 {hasVoted ? 'border-zinc-50 dark:border-zinc-800/50 cursor-default' : 'border-zinc-100 dark:border-zinc-800 hover:border-blue-500 dark:hover:border-blue-600 hover:shadow-xl hover:shadow-blue-500/5 active:scale-[0.985]'}"
          >
            <!-- Background Bar (Pure CSS Transition for smooth bar growth) -->
            <div 
              class="absolute inset-y-0 left-0 bg-blue-500/10 dark:bg-blue-400/10 transition-all duration-1000 cubic-bezier(0.34, 1.56, 0.64, 1)"
              style="width: {hasVoted ? percent : 0}%"
            ></div>

            <div class="relative p-6 flex justify-between items-center gap-6">
              <div class="flex items-center gap-5">
                {#if !hasVoted}
                  <div class="size-6 rounded-full border-2 border-zinc-200 dark:border-zinc-700 group-hover:border-blue-500 group-hover:bg-blue-500/10 transition-all flex items-center justify-center">
                    <div class="size-2 bg-blue-500 rounded-full scale-0 group-hover:scale-100 transition-transform duration-300"></div>
                  </div>
                {/if}
                <span class="text-xl font-bold text-zinc-800 dark:text-zinc-200 transition-colors group-hover:text-blue-600 dark:group-hover:text-blue-400">
                  {option}
                </span>
              </div>

              {#if hasVoted}
                <div class="flex flex-col items-end">
                  <span class="text-2xl font-black text-blue-600 dark:text-blue-400 tracking-tighter">
                    {Math.round(percent)}%
                  </span>
                  <span class="text-[9px] font-black text-zinc-400 uppercase tracking-widest mt-0.5">
                    {count} Suara
                  </span>
                </div>
              {/if}
            </div>
          </button>
        {/each}
      </div>

      {#if hasVoted}
        <div class="mt-12 flex items-center justify-center gap-3 py-4 border-t border-zinc-50 dark:border-zinc-800/50">
          <div class="size-1.5 bg-green-500 rounded-full animate-ping"></div>
          <p class="text-[10px] font-black text-zinc-400 uppercase tracking-[0.3em]">
            Real-time Updates Enabled
          </p>
        </div>
      {/if}
    </div>
  {/if}
</div>

<style>
  @reference "tailwindcss";

  /* Menghilangkan ring fokus default browser */
  button:focus-visible {
    outline: none;
    @apply ring-4 ring-blue-500/20 border-blue-500 bg-blue-50/30;
  }
</style>
