<script lang="ts">
  import { convex } from "../lib/convex";
  import { api } from "../../convex/_generated/api";
  import { slide } from "svelte/transition";
  import { toast } from "svelte-sonner";

  // Svelte 5 state
  let question = $state("");
  let options = $state(["", ""]); // Minimal 2 pilihan
  let adminKey = $state("");
  let loading = $state(false);

  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault();
    
    // Validasi dasar
    if (options.filter(o => o.trim() !== "").length < 2) {
      toast.error("Minimal harus ada 2 pilihan jawaban!");
      return;
    }

    loading = true;
    const toastId = toast.loading("Sedang menerbitkan survey...");

    try {
      const pollId = await convex.mutation(api.polls.createPoll, {
        question,
        options: options.filter(o => o.trim() !== ""),
        adminKey
      });

      toast.success("Survey berhasil diterbitkan! 🎉", { id: toastId });
      
      // Reset form
      question = "";
      options = ["", ""];
      adminKey = "";
      
      console.log("Created Poll ID:", pollId);
    } catch (err: any) {
      // Membersihkan pesan error teknis dari Convex agar ramah pengguna
      const friendlyError = err.message?.includes("Sandi Admin salah") 
        ? "Sandi Admin salah! Anda tidak diizinkan membuat survey."
        : (err.message || "Gagal membuat survey.");
        
      toast.error(friendlyError, { id: toastId });
    } finally {
      loading = false;
    }
  }

  function addOption() {
    options = [...options, ""];
  }

  function removeOption(index: number) {
    if (options.length > 2) {
      options = options.filter((_, i) => i !== index);
    }
  }
</script>

<div class="max-w-2xl mx-auto p-8 bg-white dark:bg-zinc-900 rounded-3xl shadow-2xl border border-zinc-200 dark:border-zinc-800 transition-all">
  <header class="mb-10">
    <h2 class="text-4xl font-black tracking-tight text-zinc-900 dark:text-zinc-100">Buat Survey Baru</h2>
    <p class="text-zinc-500 dark:text-zinc-400 mt-3 text-lg">Isi pertanyaan dan pilihan jawaban untuk memulai polling real-time.</p>
  </header>

  <form onsubmit={handleSubmit} class="space-y-8">
    <!-- Pertanyaan -->
    <div class="flex flex-col gap-2.5">
      <label for="question" class="text-sm font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 px-1">Pertanyaan</label>
      <input
        id="question"
        type="text"
        bind:value={question}
        placeholder="Apa yang ingin Anda tanyakan?"
        required
        class="w-full px-5 py-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/50 text-zinc-900 dark:text-zinc-100 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all placeholder:text-zinc-400 text-lg"
      />
    </div>

    <!-- Pilihan Jawaban -->
    <div class="flex flex-col gap-2.5">
      <span class="text-sm font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 px-1">Pilihan Jawaban</span>
      <div class="space-y-3">
        {#each options as _, i (i)}
          <div transition:slide={{ duration: 250 }} class="flex gap-3 items-center group">
            <div class="flex-1 relative">
              <input
                type="text"
                bind:value={options[i]}
                placeholder="Pilihan {i + 1}"
                aria-label="Pilihan jawaban {i + 1}"
                required
                class="w-full px-5 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
              />
            </div>
            {#if options.length > 2}
              <button
                type="button"
                onclick={() => removeOption(i)}
                class="p-3 text-zinc-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-xl transition-all"
                title="Hapus pilihan"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
              </button>
            {/if}
          </div>
        {/each}
      </div>
      
      <button
        type="button"
        onclick={addOption}
        class="flex items-center gap-2 text-sm font-bold text-blue-600 hover:text-blue-700 transition-all py-2 px-1 w-fit group"
      >
        <span class="bg-blue-50 dark:bg-blue-900/20 p-1 rounded-lg group-hover:scale-110 transition-transform">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
        </span>
        Tambah Pilihan
      </button>
    </div>

    <!-- Admin Key -->
    <div class="pt-8 border-t border-zinc-100 dark:border-zinc-800 flex flex-col gap-2.5">
      <label for="adminKey" class="text-sm font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 px-1">Sandi Admin</label>
      <input
        id="adminKey"
        type="password"
        bind:value={adminKey}
        placeholder="Masukkan sandi rahasia"
        required
        class="w-full px-5 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all placeholder:text-zinc-400"
      />
    </div>

    <!-- Tombol Submit -->
    <div class="pt-4">
      <button
        type="submit"
        disabled={loading}
        class="w-full py-5 px-6 bg-blue-600 hover:bg-blue-700 disabled:bg-zinc-200 dark:disabled:bg-zinc-800 disabled:text-zinc-400 text-white font-black text-lg rounded-2xl shadow-xl shadow-blue-500/25 active:scale-[0.98] transition-all flex justify-center items-center gap-3"
      >
        {#if loading}
          <svg class="animate-spin h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
        {/if}
        {loading ? "Menerbitkan..." : "Terbitkan Survey Sekarang"}
      </button>
    </div>
  </form>
</div>
