<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useRouter, RouterLink } from 'vue-router';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';


import { 
  Ticket, 
  House, 
  BadgeCheck, 
  LogOut, 
  Facebook, 
  Instagram, 
  Linkedin, 
  Twitter 
} from 'lucide-vue-next';

const router = useRouter();

// --- STATE DEFINITION ---
const tickets = ref([]);
const isClient = ref(false); // Used to ensure localStorage runs only after mount

// --- Helper Function to Calculate Stats (Works with Vue ref) ---
const calculateStats = (ticketList) => {
    const total = ticketList.length;
    // Note: Assuming 'Sold Out' and 'In Progress' are separate statuses
    const open = ticketList.filter(t => t.status === 'Open').length;
    const resolved = ticketList.filter(t => t.status === 'Sold Out').length;
    const inProgress = ticketList.filter(t => t.status === 'In Progress').length;

    return { total, open, resolved, inProgress };
};

// --- LIFECYCLE HOOK: DATA LOADING ---
onMounted(() => {
    isClient.value = true;
    const saved = localStorage.getItem("tickets"); 
    if (saved) {
        try {
            // Vue automatically unwraps the ref when setting its value
            tickets.value = JSON.parse(saved); 
        } catch (e) {
            console.error("Failed to parse tickets from localStorage:", e);
            tickets.value = [];
        }
    } else {
        tickets.value = []; 
    }
});

// --- NAVIGATION & LOGOUT FUNCTIONS ---
const onLogout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("tickets"); 
    router.push('/login'); // Vue Router push
};

const navigateToTickets = () => {
    router.push('/tickets'); // Vue Router push
};

// --- COMPUTED DATA (Dynamically calculated based on tickets.value) ---
const stats = ref(calculateStats(tickets.value));

// Since Vue's template is reactive, we can define statsData dynamically 
// and re-calculate the underlying stats when 'tickets' changes (inside watch or computed, 
// but for simplicity, we'll ensure 'stats' is updated when 'tickets' loads).

// Recalculate stats whenever tickets change
// Vue's reactivity system automatically tracks the 'tickets.value' dependency
const updateStats = () => {
    Object.assign(stats.value, calculateStats(tickets.value));
};
// We call this manually after onMounted, but Vue typically handles reactivity on state change.

// Data for the statistics cards (uses the imported icons)
const statsData = reactive([
    {  
        title: "Total Tickets", 
        // We will display the actual value from the reactive 'stats' object in the template
        valueKey: 'total', 
        icon: Ticket, 
        color: "text-indigo-500" 
    },
    {  
        title: "Open Tickets", 
        valueKey: 'open',
        icon: House, 
        color: "text-red-500" 
    },
    {  
        title: "In Progress", 
        valueKey: 'inProgress',
        icon: BadgeCheck, 
        color: "text-yellow-500" 
    },
    {  
        title: "Sold Out/Resolved", 
        valueKey: 'resolved',
        icon: BadgeCheck, // Reusing BadgeCheck as in original code
        color: "text-green-500" 
    },
]);

// Manually ensure stats are updated after onMounted runs
onMounted(updateStats);
</script>

<template>
    <div class="min-h-screen flex flex-col bg-linear-to-r from-indigo-600 to-blue-600 text-white overflow-hidden">

        <header class="px-8 py-6 flex justify-between items-center max-w-7xl w-full mx-auto">
            <h1 class="text-4xl font-extrabold">TIXIFY Dashboard</h1>
            
            <Button 
                class="bg-red-500 hover:bg-red-600 text-white font-semibold flex items-center gap-2 cursor-pointer transition duration-300"
                @click="onLogout"
            >
                <LogOut class="w-5 h-5" /> 
                Logout
            </Button>
        </header>

        <div class="grow p-6 max-w-7xl w-full mx-auto">
            
            <p class="mb-12 text-lg text-center">
                A snapshot of your current ticket status.
            </p>

            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                <Card v-for="stat in statsData" :key="stat.title" class="bg-white text-gray-900 shadow-xl border-t-4 border-indigo-400">
                    <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle class="text-sm font-medium">
                            {{ stat.title }}
                        </CardTitle>
                        <component :is="stat.icon" :class="`h-4 w-4 ${stat.color}`" />
                    </CardHeader>
                    <CardContent>
                        <div class="text-4xl font-bold">{{ stats[stat.valueKey] }}</div>
                        <p class="text-xs text-gray-500 mt-1">
                            {{ stat.title === 'Total Tickets' ? 'Overall Count' : 'Current Status' }}
                        </p>
                    </CardContent>
                </Card>
            </div>

            <div class="text-center mt-12">
                <Button 
                    class="bg-yellow-400 hover:bg-yellow-500 text-gray-800 font-bold py-3 px-8 text-lg rounded-lg shadow-xl cursor-pointer transition duration-300"
                    @click="navigateToTickets"
                >
                    Go to Ticket Management Screen
                </Button>
            </div>

        </div>
        
        <footer class="flex flex-col md:flex-row justify-between items-center gap-6 bg-gray-200 text-black w-full px-8 py-6 mt-8 text-center">
            <p class="flex items-center gap-2 text-2xl font-extrabold">
                <Ticket class="w-6 h-6 text-blue-500" />
                TIXIFY
            </p>
            
            <p class="text-gray-600 text-sm">
                © 2024 <span class="font-semibold">TIXIFY</span>. All rights reserved.
            </p>
            
            <div class="flex gap-4 text-gray-500">
                <Facebook class="w-5 h-5 cursor-pointer hover:text-blue-600 transition-colors" />
                <Instagram class="w-5 h-5 cursor-pointer hover:text-pink-500 transition-colors" />
                <Linkedin class="w-5 h-5 cursor-pointer hover:text-blue-700 transition-colors" />
                <Twitter class="w-5 h-5 cursor-pointer hover:text-sky-500 transition-colors" />
            </div>
        </footer>
    </div>
</template>