import { Injectable } from '@angular/core';
import { HttpClient, HttpParams, HttpEvent, HttpRequest } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface FileListItem {
    id: string;
    originalName: string;
    sizeBytes: number;
    contentType: string;
    tags?: string | null;
    createdAtUtc: string;
    isDeleted: boolean;
}

export interface FileListResponse {
    items: FileListItem[];
    total: number;
}

@Injectable({
    providedIn: 'root',
})
export class FileApiService {
    private readonly baseUrl = 'http://localhost:5046/api/files';

    constructor(private http: HttpClient) { }

    list(query = '', page = 1, pageSize = 20): Observable<FileListResponse> {
        let params = new HttpParams()
            .set('page', page)
            .set('pageSize', pageSize);

        if (query) {
            params = params.set('q', query);
        }

        return this.http.get<FileListResponse>(this.baseUrl, { params });
    }

    upload(file: File, tags?: string) {
        const formData = new FormData();
        formData.append('file', file);
        if (tags) {
            formData.append('tags', tags);
        }

        const req = new HttpRequest('POST', this.baseUrl, formData, {
            reportProgress: true,
        });

        return this.http.request(req);
    }

    softDelete(id: string) {
        return this.http.delete(`${this.baseUrl}/${id}`);
    }

    hardDelete(id: string) {
        return this.http.delete(`${this.baseUrl}/${id}/hard`);
    }

    download(id: string) {
        return this.http.get(`${this.baseUrl}/${id}/download`, {
            responseType: 'blob',
            observe: 'response',
        });
    }

    preview(id: string) {
        return this.http.get(`${this.baseUrl}/${id}/preview`, {
            responseType: 'blob',
            observe: 'response',
        });
    }

}
