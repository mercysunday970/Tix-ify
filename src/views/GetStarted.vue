<script setup>
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router'; 
import { Button } from '@/components/ui/button';

const router = useRouter();

// STATE DEFINITION
const formData = reactive({
  fname: "",
  lname: "",
  username: "",
  email: "",
  password: "",
});

const errors = reactive({}); // Stores validation errors
const successMsg = ref(""); // Stores success message state
const toastState = reactive({ show: false, message: '', isError: false }); // Unified toast state

// VALIDATION LOGIC
const validate = () => {
  const newErrors = {};
  if (!formData.fname.trim()) newErrors.fname = "First name is required";
  if (!formData.lname.trim()) newErrors.lname = "Last name is required";
  if (!formData.username.trim()) newErrors.username = "Username is required";
  if (!formData.email.trim()) newErrors.email = "Email is required";
  else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = "Email is invalid";
  if (!formData.password) newErrors.password = "Password is required";
  else if (formData.password.length < 6) newErrors.password = "Password must be at least 6 characters";
  return newErrors;
};

// HANDLER FOR INPUT CHANGE
const handleChange = (e) => {
  const { name, value } = e.target;
  // Update form data
  formData[name] = value;
  
  // Clear error for the current field being typed into
  if (errors[name]) {
    delete errors[name];
  }
};

// HANDLER FOR FORM SUBMISSION
const handleSubmit = () => {
  // Clear previous errors/messages
  Object.keys(errors).forEach(key => delete errors[key]);
  successMsg.value = "";
  toastState.show = false;
  
  // Run validation checks
  const validationErrors = validate();
  
  if (Object.keys(validationErrors).length > 0) {
    Object.assign(errors, validationErrors);
    
    toastState.message = "Please fix the errors before submitting.";
    toastState.isError = true;
    toastState.show = true;
    return;
  }
  
  // Successful signup logic
  localStorage.setItem("signupData", JSON.stringify(formData));
  localStorage.setItem("authToken", "mock-token-12345");
  
  successMsg.value = "Signup successful! Redirecting to dashboard...";
  toastState.message = "Signup successful!";
  toastState.isError = false;
  toastState.show = true;

  setTimeout(() => {
    successMsg.value = "";
    router.push("/Dashboard"); 
  }, 3000); 
};

// Function to close the toast
const closeToast = () => {
    toastState.show = false;
};
</script>

<template>
  <div class="flex flex-col items-center justify-center bg-linear-to-r from-indigo-600 to-blue-600 min-h-screen px-4 font-TimesNewRoman relative">

    <div
      v-if="toastState.show"
      :class="`absolute top-4 right-4 px-4 py-3 rounded z-50 shadow-lg 
        ${toastState.isError ? 'bg-red-100 border border-red-400 text-red-700' : 'bg-green-100 border border-green-400 text-green-700'}
      `"
      role="alert"
    >
      <strong class="font-bold">{{ toastState.isError ? 'Error!' : 'Success!' }}</strong>
      <span class="block sm:inline ml-2">{{ toastState.message }}</span>
      <span class="absolute top-0 bottom-0 right-0 px-4 py-3 cursor-pointer" @click="closeToast">&times;</span>
    </div>
    <h1 class="text-white text-4xl font-extrabold p-10">TIXIFY</h1>

    <form 
      @submit.prevent="handleSubmit"
      id="myForm" 
      class="flex flex-col gap-2 bg-white p-8 rounded shadow-md w-full max-w-md"
    >
      <h3 class="text-2xl font-extrabold mx-auto">Sign Up</h3>
      <p class="text- xl mx-auto">Create your TIXIFY account</p>

      <label for="fname">First Name:</label>
      <input 
        :class="`border-2 border-black border-rounded bg-gray-200 text-black p-2 rounded ${errors.fname ? 'border-red-500' : 'border-black'}`"
        type="text" 
        id="fname" 
        name="fname" 
        placeholder="John" 
        v-model="formData.fname"
        @input="handleChange"
        required 
      />
      <p v-if="errors.fname" class="text-red-500 text-sm mt-1">{{ errors.fname }}</p>

      <label for="lname">Last Name:</label>
      <input 
        :class="`border-2 border-black border-rounded bg-gray-200 text-black p-2 rounded ${errors.lname ? 'border-red-500' : 'border-black'}`"
        type="text" 
        id="lname" 
        name="lname" 
        placeholder="Doe" 
        v-model="formData.lname"
        @input="handleChange"
        required 
      />
      <p v-if="errors.lname" class="text-red-500 text-sm mt-1">{{ errors.lname }}</p>

      <label for="username">Username:</label>
      <input 
        :class="`border-2 border-black border-rounded bg-gray-200 text-black p-2 rounded ${errors.username ? 'border-red-500' : 'border-black'}`"
        type="text" 
        id="username" 
        name="username" 
        placeholder="johndoe" 
        v-model="formData.username"
        @input="handleChange"
        required 
      />
      <p v-if="errors.username" class="text-red-500 text-sm mt-1">{{ errors.username }}</p>

      <label for="email">Email:</label>
      <input 
        :class="`border-2 border-black border-rounded bg-gray-200 text-black p-2 rounded ${errors.email ? 'border-red-500' : 'border-black'}`"
        type="email" 
        id="email" 
        name="email" 
        placeholder="johndoe@example.com" 
        v-model="formData.email"
        @input="handleChange"
        required 
      />
      <p v-if="errors.email" class="text-red-500 text-sm mt-1">{{ errors.email }}</p>

      <label for="password">Password:</label>
      <input 
        :class="`border-2 border-black border-rounded bg-gray-200 text-black p-2 rounded ${errors.password ? 'border-red-500' : 'border-black'}`"
        type="password" 
        id="password" 
        name="password" 
        placeholder="********" 
        v-model="formData.password"
        @input="handleChange"
        required 
      />
      <p v-if="errors.password" class="text-red-500 text-sm mt-1">{{ errors.password }}</p>

      <Button 
        type="submit" 
        class="bg-indigo-600 hover:bg-indigo-800 text-white mt-4 cursor-pointer hover:scale-105 transition-transform"
        :disabled="!!successMsg"
      >
        Sign Up
      </Button>
    </form>

    <div v-if="successMsg" class="mt-4 text-green-600 font-semibold text-center">
      {{ successMsg }}
    </div>
  </div>
</template>