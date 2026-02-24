import { Routes } from '@angular/router';
import { ToolListComponent } from './features/tools/components/tool-list/tool-list.component';
import { ToolDetailComponent } from './features/tools/components/tool-detail/tool-detail.component';
import { ToolFormComponent } from './features/admin/components/tool-form/tool-form.component';
import { AdminToolListComponent } from './features/admin/admin-tool-list/admin-tool-list.component';
import { EditToolComponent } from './features/admin/edit-tool/edit-tool.component';
import { LoginComponent } from './features/auth/login/login.component';
import { authGuard } from './core/guards/auth.guard';
import { LogoPreview } from './features/tools/components/logo-preview/logo-preview';

export const routes: Routes = [
    { path: '', component: ToolListComponent },
    { path: 'tool/:slug', component: ToolDetailComponent },
    { path: 'login', component: LoginComponent },
    {
        path: 'admin',
        canActivate: [authGuard],
        children: [
            { path: 'manage', component: AdminToolListComponent },
            { path: 'add', component: ToolFormComponent },
            { path: 'edit/:id', component: EditToolComponent },
            { path: '', redirectTo: 'manage', pathMatch: 'full' }
        ]
    },
    { path: '**', redirectTo: '' }
];
