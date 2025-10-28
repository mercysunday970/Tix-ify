<script setup>
import { ref, reactive, onMounted, watch } from 'vue';
import { useRouter } from 'vue-router'; 
import { Button } from "@/components/ui/button";
// --- Shadcn-Vue Component Imports (Adjust paths if needed) ---
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

// --- Lucide-Vue-Next Icon Imports ---
import { 
    Ticket, 
    Facebook, 
    Instagram, 
    Linkedin, 
    Twitter, 
    Menu 
} from 'lucide-vue-next';

const router = useRouter();

// --- STATE DEFINITION ---
const tickets = ref([]);
const isClient = ref(false); // Used to control effects that depend on client-side environment (localStorage)

const deleteDialogOpen = ref(false);
const ticketToDelete = ref(null);
const dialogOpen = ref(false);

const formData = reactive({ 
    id: null, 
    title: "", 
    description: "", 
    status: "Open", 
    createdAt: new Date().toISOString() 
});

// Simple Toast/Notification State (Replacing sonner toast)
const toastState = reactive({ 
    show: false, 
    message: '', 
    isError: false 
});

// --- LIFECYCLE HOOKS ---

// Load data from localStorage on component mount
onMounted(() => {
    isClient.value = true;
    const saved = localStorage.getItem("tickets");
    if (saved) {
        try {
            tickets.value = JSON.parse(saved);
        } catch (e) {
            console.error("Failed to parse tickets from localStorage:", e);
            tickets.value = [];
        }
    }
});

// Watch 'tickets' state and save it to localStorage whenever it changes
watch(tickets, (newTickets) => {
    if (isClient.value) {
        localStorage.setItem("tickets", JSON.stringify(newTickets));
    }
}, { deep: true }); // deep: true is important for nested object reactivity

// --- HANDLERS ---

const resetFormData = () => {
    Object.assign(formData, { 
        id: Date.now(), 
        title: "", 
        description: "", 
        status: "Open", 
        createdAt: new Date().toISOString() 
    });
};

const openDialog = (ticket = null) => {
    if (ticket) {
        // Editing existing ticket
        Object.assign(formData, {
            id: ticket.id,
            title: ticket.title ?? "",
            description: ticket.description ?? "",
            status: ticket.status ?? "Open",
            createdAt: ticket.createdAt,
        });
    } else {
        // Creating new ticket
        resetFormData();
    }
    dialogOpen.value = true;
};

const handleChange = (e) => {
    // Vue uses v-model in the template, so this manual change handler is mostly for radio buttons/edge cases
    // or if we were using a raw @input event. Since we'll use v-model, this function can be simplified 
    // or removed if not strictly needed. I'll keep it to align with the original React code's structure 
    // for direct name/value updates, but v-model is preferred.
    const { name, value } = e.target;
    formData[name] = value;
};

const handleSubmit = () => {
    // 1. Determine if editing or creating
    const isEditing = tickets.value.some(t => t.id === formData.id);

    if (isEditing) {
        // 2. Editing: Map and replace the ticket
        tickets.value = tickets.value.map((t) => 
            (t.id === formData.id ? { ...t, ...formData } : t)
        );
        toastState.message = "Ticket updated successfully!";
    } else {
        // 3. Creating: Add new ticket (make sure to clone formData)
        tickets.value.push({ ...formData });
        toastState.message = "New ticket created successfully!";
    }
    
    // 4. Close dialog and show toast
    dialogOpen.value = false;
    toastState.isError = false;
    toastState.show = true;
    setTimeout(() => { toastState.show = false; }, 3000);
};

const handleDelete = (id) => {
    ticketToDelete.value = id;
    deleteDialogOpen.value = true;
};

const confirmDelete = () => {
    if (ticketToDelete.value) {
        tickets.value = tickets.value.filter((t) => t.id !== ticketToDelete.value);
        
        toastState.message = "The ticket has been successfully removed.";
        toastState.isError = false;
        toastState.show = true;
        setTimeout(() => { toastState.show = false; }, 3000);
    }
    
    ticketToDelete.value = null;
    deleteDialogOpen.value = false;
};

// --- UTILITIES ---
const formatDate = (isoString) => {
    const date = new Date(isoString);
    return date.toLocaleString();
};

const STATUS_OPTIONS = [
    { value: 'Open', label: 'Open' },
    { value: 'In Progress', label: 'In Progress' },
    { value: 'Sold Out', label: 'Sold Out' },
];

const navigateToDashboard = () => router.push('/dashboard');
</script>

<template>
    <div class="min-h-screen flex flex-col bg-linear-to-r from-indigo-600 to-blue-600 w-full mx-auto pt-6 text-white overflow-hidden">
        
        <div
            v-if="toastState.show"
            :class="`absolute top-4 right-4 px-4 py-3 rounded z-50 shadow-lg 
            ${toastState.isError ? 'bg-red-100 border border-red-400 text-red-700' : 'bg-green-100 border border-green-400 text-green-700'}
            `"
            role="alert"
        >
            <strong class="font-bold">{{ toastState.isError ? 'Error!' : 'Success!' }}</strong>
            <span class="block sm:inline ml-2">{{ toastState.message }}</span>
            <span class="absolute top-0 bottom-0 right-0 px-4 py-3 cursor-pointer" @click="toastState.show = false">&times;</span>
        </div>
        <nav>
            <Button 
                class=" bg-indigo-500 px-4 mx-4 text-white font-semibold flex items-center gap-2 hover:scale-105 hover:bg-indigo-600 cursor-pointer transition duration-300"
                @click="navigateToDashboard"
            >
                <Menu />
                Dashboard
            </Button>
        </nav>
        
        <main>
            <div class='mx-auto text-center gap-5'>
                <Ticket class="w-12 h-12 text-white mx-auto mb-4" />
                <h1 class="text-4xl text-center font-extrabold mb-4">TIXIFY Ticket Management</h1> 
            </div>
        </main>

        <div class="grow p-6">
            <div v-if="isClient">
                <div v-if="tickets.length === 0" class="max-w-md mx-auto">
                    <Card class="bg-gray-200 text-black text-center">
                        <CardHeader>
                            <CardTitle>No Tickets Found</CardTitle>
                            <CardDescription>Click below to create your first event ticket.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Button 
                                class="bg-yellow-400 hover:bg-yellow-500 cursor-pointer text-gray-800 font-bold py-3 px-4 rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-400 transition duration-300"
                                @click="openDialog()"
                            >
                                Create Ticket
                            </Button>
                        </CardContent>
                        <CardFooter></CardFooter>
                    </Card>
                </div> 

                <div v-else>
                    <div class="flex justify-end mb-4 px-10">
                        <Button 
                            class="bg-yellow-400 text-gray-800 font-bold py-3 px-4 rounded-lg hover:bg-yellow-500 cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-400 transition duration-300"
                            @click="openDialog()"
                        >
                            + Create New Ticket
                        </Button>
                    </div>

                    <div class="max-w-4xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                        <Card class="bg-gray-200 text-black" v-for="(ticket, index) in tickets" :key="ticket.id ?? index">
                            <CardHeader>
                                <CardTitle>{{ ticket.title }}</CardTitle>
                                <span
                                    :class="`text-xs font-semibold px-2 py-0.5 rounded-full whitespace-nowrap 
                                    ${ticket.status === 'Open' ? 'bg-green-100 text-green-800' :
                                      ticket.status === 'In Progress' ? 'bg-amber-100 text-amber-800' :
                                      ticket.status === 'Sold Out' ? 'bg-gray-100 text-gray-800' :
                                      'bg-gray-100 text-gray-800'}
                                    `"
                                >
                                    {{ ticket.status }}
                                </span>
                                <CardDescription>{{ ticket.description }}</CardDescription>
                                <p class="text-xs text-gray-500 mt-1">
                                    Created at: {{ formatDate(ticket.createdAt) }}
                                </p>
                            </CardHeader>
                            <CardFooter class="flex justify-end space-x-2">
                                <Button 
                                    class="bg-white text-black cursor-pointer font-bold py-3 px-4 rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-400 transition duration-100"
                                    size="sm" 
                                    @click="openDialog(ticket)"
                                >
                                    Edit
                                </Button>
                                
                                <Button
                                    class="bg-red-500 cursor-pointer font-bold py-3 px-4 rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-400 transition duration-300"
                                    size="sm"
                                    variant="destructive"
                                    @click="handleDelete(ticket.id)"
                                >
                                    Delete
                                </Button>
                            </CardFooter>
                        </Card>
                    </div>
                </div>
            </div>
            
            <Dialog :open="dialogOpen" @update:open="setDialogOpen">
                <DialogContent class="bg-gray-300 text-black border-none shadow-2xl">
                    <DialogHeader>
                        <DialogTitle>{{ formData.id && tickets.some(t => t.id === formData.id) ? 'Edit Ticket' : 'Create New Ticket' }}</DialogTitle>
                        <DialogDescription>Fill in the details for your event ticket.</DialogDescription>
                    </DialogHeader>

                    <form @submit.prevent="handleSubmit" class="mt-4 space-y-4">
                        <div class='space-y-2'>
                            <Label for="title">Title</Label>
                            <Input
                                id="title"
                                name="title"
                                v-model="formData.title"
                                required
                                placeholder="Enter ticket title"
                            />
                        </div>
                        <div class='space-y-2'>
                            <Label for="description">Description</Label>
                            <Input
                                id="description"
                                name="description"
                                v-model="formData.description"
                                required
                                placeholder="Enter ticket description"
                            />
                        </div>

                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Ticket Status</label>
                            <div class="flex space-x-4">
                                <div v-for="option in STATUS_OPTIONS" :key="option.value" class="flex items-center">
                                    <input
                                        :id="`status-${option.value}`"
                                        name="status"
                                        type="radio"
                                        :value="option.value"
                                        v-model="formData.status"
                                        class="h-4 w-4 text-indigo-600 border-gray-300 focus:ring-indigo-500"
                                    />
                                    <label 
                                        :for="`status-${option.value}`" 
                                        class="ml-2 block text-sm font-medium text-gray-700 cursor-pointer"
                                    >
                                        {{ option.label }}
                                    </label>
                                </div>
                            </div>
                        </div>

                        <DialogFooter class="flex justify-end space-x-2">
                            <DialogClose as-child>
                                <Button 
                                    class="bg-white cursor-pointer"
                                    type="button" variant="outline"
                                >
                                    Cancel
                                </Button>
                            </DialogClose>

                            <Button 
                                class="bg-yellow-400 cursor-pointer font-bold py-3 px-4 rounded-lg hover:bg-yellow-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-400 transition duration-300"
                                type="submit"
                            >
                                {{ formData.id && tickets.some(t => t.id === formData.id) ? 'Save Changes' : 'Create' }}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        
            <Dialog :open="deleteDialogOpen" @update:open="setDeleteDialogOpen">
                <DialogContent class="bg-gray-200 text-black">
                    <DialogHeader>
                        <DialogTitle class="text-red-600">Confirm Deletion</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete this ticket? This action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter class="flex justify-end space-x-2">
                        <Button class="bg-white cursor-pointer"
                            variant="outline" 
                            @click="deleteDialogOpen = false"
                        >
                            Cancel
                        </Button>
                        <Button 
                            class="bg-red-500 cursor-pointer"
                            variant="destructive" 
                            @click="confirmDelete"
                        >
                            Delete
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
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