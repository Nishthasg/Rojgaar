import { Component } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { WorkerService } from 'src/app/services/worker.service';

@Component({
  selector: 'app-worker-register',
  templateUrl: './worker-register.component.html',
  styleUrls: ['./worker-register.component.scss']
})
export class WorkerRegisterComponent {
  workerForm = new FormGroup({
  category: new FormControl("", Validators.required),
 // profileImage: new FormControl("", Validators.required),
  availability: new FormControl(''),
  hourlyRate: new FormControl('', Validators.required),
  state: new FormControl('', Validators.required),
  city: new FormControl('', Validators.required),
  // skills: new FormControl('', Validators.required),
  experience: new FormControl('', Validators.required), 
  bio: new FormControl('', Validators.required)
  })
   
skills: string[] = [];
skillInput: string = '';
skillTouched: boolean = false;
categories: any[] = [];
states: any[] = [];
cities: any[] = [];

  constructor(private _WS: WorkerService, private router: Router){}

  ngOnInit() {
    this._WS.getCategories().subscribe({
      next: (response: any) =>{
        console.log('Categories:', response);
        this.categories = response.data;
      }, error: (error) =>{
        console.error('Error fetching categories:', error);
      }
    });

    this._WS.getStates().subscribe({
      next: (response: any) =>{
        console.log('States:', response);
         this.states = response.data;
      }, error: (error) =>{
        console.error('Error fetching states:', error);
      }
    })
  }
  onStateChange(event: any) {
   const selectedState = event.target.value;
   console.log('Selected State:', selectedState);
  //  this.cities = [];
   this.workerForm.patchValue({
        city: ''
    });

    if (!selectedState) {
        return;
    }

    this._WS.getCityByState(selectedState).subscribe({
      next: (response: any) =>{
        this.cities = response.data;
      }, error: (error) =>{
        console.error('Error fetching cities:', error);
      }
    });

  }
  selectedImage: File | null = null;
imagePreview: string | null = null;
imageError = '';

onImageSelected(event: Event): void {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];

  this.imageError = '';

  if (!file) {
    this.selectedImage = null;
    this.imagePreview = null;
    return;
  }

  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];

  if (!allowedTypes.includes(file.type)) {
    this.imageError = 'Only JPG, PNG and WEBP images are allowed.';
    input.value = '';
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    this.imageError = 'Image size must not exceed 5 MB.';
    input.value = '';
    return;
  }

  this.selectedImage = file;

  const reader = new FileReader();

  reader.onload = () => {
    this.imagePreview = reader.result as string;
  };

  reader.readAsDataURL(file);
}
  // onSubmit(){
  //  if(this.workerForm.valid){
  //   const workerData = {
  //     ...this.workerForm.value,
  //     skills: this.skills
  //   };
  //    this._WS.registerWorker(workerData).subscribe({
  //     next: (response) =>{
  //       console.log(response);
  //       alert("Registered Successfully.");
  //     }, error:(error) =>{
  //       console.error(error);
  //       alert(error.error.message);
  //     }
  //    });
     
  //    this.router.navigate(['/home']);
  //  }else {
  //      this.workerForm.markAllAsTouched();
  //  }
  // }

onSubmit() {

  // 1. Validate the reactive form
  if (this.workerForm.invalid) {
    this.workerForm.markAllAsTouched();
    return;
  }

  // 2. Validate skills
  if (this.skills.length === 0) {
    this.skillTouched = true;
    return;
  }

  // 3. Validate profile image (if mandatory)
  if (!this.selectedImage) {
    this.imageError = 'Please upload your profile photo.';
    return;
  }

  // 4. Create FormData
  const formData = new FormData();

  const workerData = this.workerForm.value;

  // 5. Append form fields
  formData.append('category', workerData.category || '');
  formData.append('experience', String(workerData.experience || ''));
  formData.append('hourlyRate', String(workerData.hourlyRate || ''));
  formData.append('state', workerData.state || '');
  formData.append('city', workerData.city || '');
  formData.append('availability', workerData.availability || '');
  formData.append('bio', workerData.bio || '');

  // 6. Append skills as JSON string
  formData.append('skills', JSON.stringify(this.skills));

  // 7. Append actual image file
  formData.append('image', this.selectedImage);

  // 8. Call registration API
  this._WS.registerWorker(formData).subscribe({

    next: (response) => {
      console.log('Worker registered successfully:', response);

      alert('Registered Successfully.');

      // Navigate only after successful registration
      this.router.navigate(['/home']);
    },

    error: (error) => {
      console.error('Worker registration failed:', error);

      alert(error.error?.message || 'Worker registration failed.');
    }

  });
}

  addSkill() {

  const skill = this.skillInput.trim();

  if (!skill) {
    return;
  }

  // Avoid duplicate skills
  if (!this.skills.includes(skill)) {
    this.skills.push(skill);
  }

  this.skillInput = '';
  this.skillTouched = true;

  console.log('Skills:', this.skills);
}
removeSkill(index: number) {
  this.skills.splice(index, 1);
}
}
