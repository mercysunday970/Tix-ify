<script setup>
import { ref, reactive } from 'vue';
import { useRouter, RouterLink } from 'vue-router';
import { Ticket } from 'lucide-vue-next'; 
import { Button } from '@/components/ui/button'; 

const router = useRouter();

// STATE DEFINITION
const email = ref('');
const password = ref('');
const errors = reactive({}); // Use reactive for an object state
const toast = reactive({ show: false, message: '', isError: false });
const isLoading = ref(false);

// VALIDATION LOGIC
const validate = () => {
  const newErrors = {};
  if (!email.value) newErrors.email = 'Email address is required.';
  else if (!/\S+@\S+\.\S+/.test(email.value)) newErrors.email = 'Email address is invalid.';
  if (!password.value) newErrors.password = 'Password is required.';
  return newErrors;
};

// SUBMISSION HANDLER
const handleSubmit = async () => {
  toast.show = false;
  
  const validationErrors = validate();
  if (Object.keys(validationErrors).length > 0) {
    Object.keys(errors).forEach(key => delete errors[key]);
    Object.assign(errors, validationErrors);
    return;
  }
  
  Object.keys(errors).forEach(key => delete errors[key]);
  isLoading.value = true;

  await new Promise(resolve => setTimeout(resolve, 500)); 

  const storedUserDataString = localStorage.getItem("signupData");
  let isAuthenticated = false;

  if (storedUserDataString) {
      try {
          const storedUser = JSON.parse(storedUserDataString);
          
          if (email.value === storedUser.email && password.value === storedUser.password) {
              isAuthenticated = true;
          }
      } catch (e) {
          console.error("Failed to parse signupData from localStorage:", e);
      }
  }

  if (isAuthenticated) {
      localStorage.setItem('authToken', 'mock-token-12345');
      toast.show = true;
      toast.message = 'Login successful!';
      toast.isError = false;
      
      setTimeout(() => {
        toast.show = false;
        router.push('/dashboard');
      }, 2000);

  } else {
      const errorMessage = 'Invalid email or password.';
      errors.email = errorMessage;
      errors.password = errorMessage;
      toast.show = true;
      toast.message = errorMessage;
      toast.isError = true;
  }
  
  isLoading.value = false;
};

// Function to close the toast
const closeToast = () => {
    toast.show = false;
};
</script>

<template>
  <div class="w-full flex items-center justify-center p-6 sm:p-12 relative bg-linear-to-br from-indigo-600 to-blue-500 font-TimesNewRoman min-h-screen">
    
    <div
      v-if="toast.show"
      :class="`absolute top-4 right-4 px-4 py-3 rounded z-50 shadow-lg 
        ${toast.isError ? 'bg-red-100 border border-red-400 text-red-700' : 'bg-green-100 border border-green-400 text-green-700'}
      `"
      role="alert"
    >
      <strong class="font-bold">{{ toast.isError ? 'Error!' : 'Success!' }}</strong>
      <span class="block sm:inline ml-2">{{ toast.message }}</span>
      <span class="absolute top-0 bottom-0 right-0 px-4 py-3 cursor-pointer" @click="closeToast">&times;</span>
    </div>

    <div class="w-full max-w-md bg-gray-300 p-6 rounded-lg shadow-lg">
      <div class="lg:hidden text-center mb-8">
        <div class="inline-block p-3 rounded-xl bg-linear-to-br from-indigo-600 to-blue-500">
          <Ticket class="h-12 w-12 text-blue-500" />
        </div>
        <h1 class="text-3xl font-bold mt-4 text-gray-800">TIXIFY</h1>
      </div>

      <h2 class="text-3xl font-bold text-white mb-2">Welcome Back!</h2>
      <p class="text-white mb-8">Please enter your details to sign in.</p>

      <form @submit.prevent="handleSubmit" class="space-y-6">
        <div>
          <label for="email" class="block text-sm font-medium text-gray-700 mb-1">Email</label>
          <input
            id="email"
            type="email"
            v-model="email"
            placeholder="user@example.com"
            :class="`w-full pl-3 pr-4 py-3 border rounded-lg focus:ring-2 transition ${
              errors.email ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-gray-300 focus:ring-indigo-500 focus:border-indigo-500'
            }`"
            aria-label="Email Address"
            :aria-invalid="!!errors.email"
            aria-describedby="email-error"
          />
          <p v-if="errors.email" id="email-error" class="text-red-600 text-sm mt-1">{{ errors.email }}</p>
        </div>

        <div>
          <div class="flex justify-between items-baseline">
            <label for="password" class="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <a href="#" class="text-sm text-indigo-600 hover:underline">Forgot password?</a>
          </div>
          <input
            id="password"
            type="password"
            v-model="password"
            placeholder="password123"
            :class="`w-full pl-3 pr-4 py-3 border rounded-lg focus:ring-2 transition ${
              errors.password ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-gray-300 focus:ring-indigo-500 focus:border-indigo-500'
            }`"
            aria-label="Password"
            :aria-invalid="!!errors.password"
            aria-describedby="password-error"
          />
          <p v-if="errors.password" id="password-error" class="text-red-600 text-sm mt-1">{{ errors.password }}</p>
        </div>

        <Button
          type="submit"
          :disabled="isLoading"
          class="w-full mt-8 bg-yellow-400 text-gray-800 font-bold py-3 px-4 rounded-lg  cursor-pointer hover:bg-yellow-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-400 transition duration-300 flex items-center justify-center disabled:bg-yellow-300 disabled:cursor-not-allowed"
        >
          <svg v-if="isLoading" class="h-6 w-6 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
          </svg>
          <span v-else>Login</span>
        </Button>
      </form>

      <div class="flex items-center my-6" role="separator">
        <div class="grow border-t border-gray-300" />
        <span class="shrink mx-4 text-gray-500 text-sm">Or continue with</span>
        <div class="grow border-t border-gray-300" />
      </div>

      <button
        class="w-full flex items-center justify-center gap-3 py-3 px-4 border border-gray-300 cursor-pointer rounded-lg hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-300 transition"
      >
        <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 4C8.7 4 6 6.7 6 10C6 11.8 6.8 13.5 8 14.7L6.6 16.1C5.1 14.5 4 12.3 4 10C4 5.6 7.6 2 12 2C14.8 2 17.3 3.1 19.1 4.9L16.9 7.1C15.6 6 13.9 5.4 12 5.4C9.5 5.4 7.4 7.5 7.4 10C7.4 12.5 9.5 14.6 12 14.6C13.8 14.6 15.2 14.2 16.3 13.5C17.2 13 17.9 12.3 18.2 11.5H12V9.8H20.4C20.5 10.3 20.6 10.9 20.6 11.5C20.6 15.6 17.4 19 12 19C7.6 19 4 15.4 4 11C4 6.6 7.6 3 12 3C14.8 3 17.3 4.1 19.1 5.9L17.5 7.5C16.3 6.4 14.3 5.8 12 5.8C8.9 5.8 6.4 8.3 6.4 11.4C6.4 14.5 8.9 17 12 17C14.8 17 16.9 15.8 17.9 14.8L19.5 16.4C18 17.9 15.2 19.8 12 19.8C6.5 19.8 2 15.3 2 9.8C2 4.3 6.5 0 12 0C16 0 19.4 1.7 21.6 4.3L19.4 6.5C18.1 4.9 15.5 4 12 4Z" fill="#DB4437"/>
        </svg>

        <span class="font-medium text-gray-700">Sign in with Google</span>
      </button>

      <p class="text-center text-gray-600 mt-8">
        Don't have an account? 
        <RouterLink to="/getStarted" class="font-medium text-indigo-600 hover:underline">
          Get Started
        </RouterLink>
      </p>
    </div>
  </div>
</template>